import { Locator, Page, expect, test } from '@playwright/test';
import { abrirEm, emBrasilia, entrarPelaIntro, passar } from './apoio';
import { OpcoesDoYouTube, YouTubeSimulado, simularYouTube } from './youtube-simulado';

const NO_DIA = emBrasilia('2026-12-27T10:00:00');

const PLAYLIST = [
  'Primeira de exemplo Banda A',
  'Segunda de exemplo Banda B',
  'Terceira de exemplo Banda C',
  'Quarta de exemplo Banda D',
];

test.describe('Player', () => {
  test('antes do primeiro play há só a fachada: nada do YouTube é carregado', async ({ page }) => {
    const { player, youtube } = await abrirPlayer(page);

    await expect(player.getByRole('listitem')).toHaveText(PLAYLIST);
    await esperarFaixa(player, 'Primeira de exemplo', 'Banda A');
    await expect(page.locator('iframe')).toHaveCount(0);
    expect(youtube.pedidos).toEqual([]);
  });

  test('tocar mostra o clipe na tela, dentro da página e sem autoplay', async ({ page }) => {
    const { player, youtube } = await abrirPlayer(page);

    await botao(player, 'Tocar de exemplo').click();

    await expect(player.locator('iframe')).toBeVisible();
    await esperarTocando(youtube, 'video-um-01');
    const { opcoes } = await youtube.registro();
    expect(opcoes['playerVars']).toMatchObject({ playsinline: 1 });
    expect(opcoes['playerVars']).not.toHaveProperty('autoplay');
  });

  test('tocar na tela da fachada também começa a Faixa', async ({ page }) => {
    const { player, youtube } = await abrirPlayer(page);

    await player.getByTestId('tela-do-player').click();

    await esperarTocando(youtube, 'video-um-01');
  });

  test('o mesmo botão pausa e volta a tocar', async ({ page }) => {
    const { player, youtube } = await abrirPlayer(page);
    await botao(player, 'Tocar de exemplo').click();
    await esperarTocando(youtube, 'video-um-01');

    await botao(player, 'Pausar de exemplo').click();
    await expect.poll(async () => (await youtube.registro()).tocando).toBe(false);

    await botao(player, 'Tocar de exemplo').click();
    await esperarTocando(youtube, 'video-um-01');
    expect((await youtube.registro()).carregados).toEqual(['video-um-01']);
  });

  test('próxima e anterior andam pela Playlist, dando a volta nas pontas', async ({ page }) => {
    const { player, youtube } = await abrirPlayer(page);

    await botao(player, 'Anterior de exemplo').click();
    await esperarFaixa(player, 'Quarta de exemplo', 'Banda D');
    await esperarTocando(youtube, 'video-quatro');

    await botao(player, 'Próxima de exemplo').click();
    await esperarFaixa(player, 'Primeira de exemplo', 'Banda A');
    await esperarTocando(youtube, 'video-um-01');

    await botao(player, 'Próxima de exemplo').click();
    await esperarTocando(youtube, 'video-dois1');
  });

  test('escolher na Playlist toca a Faixa escolhida e a marca como atual', async ({ page }) => {
    const { player, youtube } = await abrirPlayer(page);

    await player.getByRole('button', { name: /Terceira de exemplo/ }).click();

    await esperarFaixa(player, 'Terceira de exemplo', 'Banda C');
    await esperarTocando(youtube, 'video-tres1');
    await expect(player.getByRole('button', { name: /Terceira de exemplo/ })).toHaveAttribute(
      'aria-current',
      'true',
    );
    await expect(player.locator('[aria-current="true"]')).toHaveCount(1);
  });

  test('o aleatório "Que a sorte esteja sempre a seu favor" sorteia outra Faixa', async ({
    page,
  }) => {
    await page.addInitScript(() => (Math.random = () => 0.99));
    const { player, youtube } = await abrirPlayer(page);
    const sorte = botao(player, 'Que a sorte de exemplo esteja a seu favor');

    await sorte.click();
    await esperarTocando(youtube, 'video-quatro');

    // Mesmo com o sorteio repetindo o número, a Faixa atual não sai de novo.
    await sorte.click();
    await esperarTocando(youtube, 'video-tres1');
  });

  test('quando a Faixa termina, a próxima começa sozinha', async ({ page }) => {
    const { player, youtube } = await abrirPlayer(page);
    await botao(player, 'Tocar de exemplo').click();
    await esperarTocando(youtube, 'video-um-01');

    await youtube.terminar();

    await esperarFaixa(player, 'Segunda de exemplo', 'Banda B');
    await esperarTocando(youtube, 'video-dois1');
  });

  for (const codigo of [101, 150]) {
    test(`uma Faixa que não pode ser incorporada (erro ${codigo}) é pulada`, async ({ page }) => {
      const { player, youtube } = await abrirPlayer(page, { erros: { 'video-dois1': codigo } });
      await botao(player, 'Tocar de exemplo').click();
      await esperarTocando(youtube, 'video-um-01');

      await botao(player, 'Próxima de exemplo').click();

      await esperarFaixa(player, 'Terceira de exemplo', 'Banda C');
      await esperarTocando(youtube, 'video-tres1');
      const bloqueada = player.getByRole('button', { name: /Segunda de exemplo/ });
      await expect(bloqueada).toBeDisabled();
      await expect(bloqueada).toContainText('indisponível de exemplo');

      // Já marcada, ela nem é carregada de novo.
      await botao(player, 'Anterior de exemplo').click();
      await esperarTocando(youtube, 'video-um-01');
      expect((await youtube.registro()).carregados).toEqual([
        'video-um-01',
        'video-dois1',
        'video-tres1',
        'video-um-01',
      ]);
    });
  }

  test('se nenhuma Faixa pode ser incorporada, o Player avisa e para de tentar', async ({
    page,
  }) => {
    const { player, youtube } = await abrirPlayer(page, {
      erros: { 'video-um-01': 150, 'video-dois1': 150, 'video-tres1': 101, 'video-quatro': 100 },
    });

    await botao(player, 'Tocar de exemplo').click();

    await expect(player.getByRole('status')).toHaveText('Nenhuma Faixa de exemplo toca aqui.');
    expect((await youtube.registro()).carregados).toHaveLength(4);
    await expect(botao(player, 'Tocar de exemplo')).toBeDisabled();
  });

  test('se o YouTube não carrega, o Player avisa e deixa tentar de novo', async ({ page }) => {
    const { player, youtube } = await abrirPlayer(page, { semApi: true });

    await botao(player, 'Tocar de exemplo').click();
    await expect(player.getByRole('status')).toHaveText('O YouTube de exemplo não respondeu.');

    youtube.religar();
    await botao(player, 'Tocar de exemplo').click();

    await esperarTocando(youtube, 'video-um-01');
    await expect(player.getByRole('status')).toHaveText('');
  });

  for (const [caso, falha] of [
    ['a API chega só pela metade', { apiPelaMetade: true }],
    ['o vídeo nunca fica pronto', { semPronto: true }],
  ] as const) {
    test(`se ${caso}, o Player desiste, avisa e deixa tentar de novo`, async ({ page }) => {
      const { player, youtube } = await abrirPlayer(page, falha);

      await botao(player, 'Tocar de exemplo').click();
      await expect.poll(() => youtube.pedidos.length).toBeGreaterThan(0);
      await expect(player.getByText('carregando de exemplo…')).toBeVisible();
      await page.waitForFunction(() => 'YT' in window);
      await passar(page, 16_000);
      await expect(player.getByRole('status')).toHaveText('O YouTube de exemplo não respondeu.');
      await expect(page.locator('iframe')).toHaveCount(0);

      youtube.religar();
      await botao(player, 'Tocar de exemplo').click();

      await esperarTocando(youtube, 'video-um-01');
    });
  }

  test('um erro de reprodução do vídeo (erro 5) também pula a Faixa', async ({ page }) => {
    const { player, youtube } = await abrirPlayer(page, { erros: { 'video-um-01': 5 } });

    await botao(player, 'Tocar de exemplo').click();

    await esperarTocando(youtube, 'video-dois1');
  });

  test('numa tela estreita (320 px), o vídeo continua com pelo menos 200×200 px', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    const { player, youtube } = await abrirPlayer(page);
    await botao(player, 'Tocar de exemplo').click();
    await esperarTocando(youtube, 'video-um-01');

    const caixa = (await player.locator('iframe').boundingBox())!;

    expect(caixa.width).toBeGreaterThanOrEqual(200);
    expect(caixa.height).toBeGreaterThanOrEqual(200);
  });

  test('a barra de progresso e os tempos acompanham o vídeo', async ({ page }) => {
    const { player, youtube } = await abrirPlayer(page);
    await botao(player, 'Tocar de exemplo').click();
    await esperarTocando(youtube, 'video-um-01');
    const barra = player.getByRole('progressbar', { name: 'Progresso de exemplo' });

    await youtube.irPara(50);

    await expect(barra).toHaveAttribute('aria-valuenow', '25');
    await expect(barra).toHaveAttribute('aria-valuetext', '0:50 / 3:20');
    await expect(player.getByTestId('tempo-decorrido')).toHaveText('0:50');
    await expect(player.getByTestId('tempo-total')).toHaveText('3:20');

    await youtube.irPara(150);
    await expect(barra).toHaveAttribute('aria-valuenow', '75');

    // Outra Faixa recomeça do zero.
    await botao(player, 'Próxima de exemplo').click();
    await expect(barra).toHaveAttribute('aria-valuenow', '0');
  });

  test('avisa dos anúncios e tem o adesivo da playlist no Spotify', async ({ page }) => {
    const { player } = await abrirPlayer(page);

    await expect(player.getByText('O YouTube de exemplo pode mostrar anúncios.')).toBeVisible();
    const adesivo = player.getByRole('link', { name: 'Playlist de exemplo no Spotify' });
    await expect(adesivo).toHaveAttribute('href', 'https://open.spotify.com/playlist/exemplo');
    await expect(adesivo).toHaveAttribute('target', '_blank');
    await expect(adesivo).toHaveAttribute('rel', /noopener/);
  });

  test('o vídeo tem pelo menos 200×200 px e nada por cima, nem o botão de som', async ({
    page,
  }) => {
    const { player, youtube } = await abrirPlayer(page);
    await botao(player, 'Tocar de exemplo').click();
    await esperarTocando(youtube, 'video-um-01');
    const video = player.locator('iframe');

    // O pior caso para o botão de som, fixo no canto: o vídeo encostado no pé da tela.
    await video.evaluate((no) => no.scrollIntoView({ block: 'end' }));

    const caixa = (await video.boundingBox())!;
    expect(caixa.width).toBeGreaterThanOrEqual(200);
    expect(caixa.height).toBeGreaterThanOrEqual(200);
    const botaoDeSom = (await page
      .getByRole('button', { name: 'Desligar os sons de exemplo' })
      .boundingBox())!;
    expect(caixa.x + caixa.width).toBeLessThanOrEqual(botaoDeSom.x);
    expect(await video.evaluate(pontosCobertos)).toEqual([]);
  });

  test('no desktop, o Player continua à vista enquanto a página rola', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'só no desktop');
    const { player } = await abrirPlayer(page);
    const tocar = botao(player, 'Tocar de exemplo');

    for (const secao of ['Mural de exemplo', 'Depoimentos de exemplo', 'Recado de exemplo']) {
      await page.getByRole('heading', { name: new RegExp(secao) }).scrollIntoViewIfNeeded();
      await expect(player.getByTestId('tela-do-player')).toBeInViewport({ ratio: 1 });
      await expect(tocar).toBeInViewport({ ratio: 1 });
      await expect(player.getByRole('link')).toBeInViewport({ ratio: 1 });
    }
  });
});

async function abrirPlayer(
  page: Page,
  opcoes?: OpcoesDoYouTube,
): Promise<{ player: Locator; youtube: YouTubeSimulado }> {
  const youtube = await simularYouTube(page, opcoes);
  await abrirEm(page, NO_DIA);
  await entrarPelaIntro(page);
  const player = page.getByRole('region', { name: 'Aquele em que o Player de exemplo toca' });
  await player.scrollIntoViewIfNeeded();
  return { player, youtube };
}

function botao(player: Locator, nome: string): Locator {
  return player.getByRole('button', { name: nome, exact: true });
}

/** O nome da Faixa e do artista no corpo do aparelho. */
async function esperarFaixa(player: Locator, titulo: string, artista: string): Promise<void> {
  await expect(player.getByTestId('faixa-atual')).toHaveText(`${titulo} ${artista}`);
}

async function esperarTocando(youtube: YouTubeSimulado, videoId: string): Promise<void> {
  await expect
    .poll(async () => {
      const { carregados, tocando } = await youtube.registro();
      return tocando ? carregados.at(-1) : 'parado';
    })
    .toBe(videoId);
}

/** Os pontos do elemento (cantos e centro) em que outra coisa está por cima. */
function pontosCobertos(elemento: Element): string[] {
  const { left, right, top, bottom } = elemento.getBoundingClientRect();
  const pontos = [
    [left + 2, top + 2],
    [right - 2, top + 2],
    [left + 2, bottom - 2],
    [right - 2, bottom - 2],
    [(left + right) / 2, (top + bottom) / 2],
  ];
  return pontos
    .filter(([x, y]) => document.elementFromPoint(x, y) !== elemento)
    .map(([x, y]) => `${Math.round(x)},${Math.round(y)}`);
}
