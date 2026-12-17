import { Locator, Page, expect, test } from '@playwright/test';
import { EASTER_EGGS } from '../src/app/easter-eggs/easter-eggs';
import { abrirParado, emBrasilia, entrarPelaIntro, esperarFrase, exemplo, passar } from './apoio';
import { simularAudio } from './audio-simulado';

const NO_DIA = emBrasilia('2026-12-27T10:00:00');
const REPETIR = { name: exemplo.contador.repetir };
const CONFISSAO = exemplo.easterEggs.teimosia.frase;
const AMOSTRA = { name: exemplo.quemSouEu.amostra };
const { regras } = exemplo.easterEggs;

/** O texto do Placar com `encontrados` Easter eggs achados, do total de Easter eggs do Perfil. */
function textoDoPlacar(encontrados: number): string {
  return `${exemplo.easterEggs.placar}: ${encontrados}/${EASTER_EGGS.length}`;
}

function confissao(page: Page) {
  return page.getByText(CONFISSAO);
}

/** O anúncio verde do Acerto. */
function anuncio(page: Page) {
  return page.getByRole('status').filter({ hasText: exemplo.easterEggs.encontrado });
}

function placar(page: Page) {
  return page.getByTestId('placar');
}

/** Um toque com o relógio parado: o tempo anda um pouco para a tela responder. */
async function tocar(alvo: Locator): Promise<void> {
  await alvo.click();
  await passar(alvo.page(), 100);
}

/** Espera a sequência do Contador chegar ao fim e toca no número. */
async function repetir(page: Page): Promise<void> {
  await passar(page, 8000);
  await esperarFrase(page, 'Dhuzinhafazquase23');
  await page.getByRole('button', REPETIR).click();
}

/** Duas repetições normais e o terceiro toque, que é a Teimosia. */
async function teimar(page: Page): Promise<void> {
  await repetir(page);
  await repetir(page);
  await repetir(page);
  await passar(page, 100);
}

/** Um ponto da tela onde só aparece o Céu: nenhum cartão, botão ou texto por cima. */
async function pontoNoCeu(page: Page): Promise<{ x: number; y: number }> {
  const ponto = await page.evaluate(() => {
    for (let y = innerHeight - 20; y > 20; y -= 15) {
      for (let x = 10; x < innerWidth; x += 15) {
        const alvo = document.elementFromPoint(x, y);
        if (alvo?.matches('.secao, main, body')) return { x, y };
      }
    }
    return undefined;
  });
  if (!ponto) throw new Error('nenhum pedaço de Céu à vista');
  return ponto;
}

async function segurarNoCeu(page: Page, milissegundos: number): Promise<void> {
  const { x, y } = await pontoNoCeu(page);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await passar(page, milissegundos);
}

/** A página vai para o segundo plano (ou volta dele), como quando a Dhu troca de app. */
async function mudarVisibilidade(page: Page, estado: 'hidden' | 'visible'): Promise<void> {
  await page.evaluate((estado) => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => estado });
    document.dispatchEvent(new Event('visibilitychange'));
  }, estado);
}

async function ficarFora(page: Page, milissegundos: number): Promise<void> {
  await mudarVisibilidade(page, 'hidden');
  await page.clock.fastForward(milissegundos);
  await mudarVisibilidade(page, 'visible');
  await passar(page, 100);
}

function meteoro(page: Page) {
  return page.getByTestId('meteoro-tocavel');
}

/** Toca no meio do meteoro, onde ele estiver agora. O alvo tem pelo menos 44 px. */
async function tocarNoMeteoro(page: Page): Promise<void> {
  const caixa = await meteoro(page).boundingBox();
  if (!caixa) throw new Error('nenhum meteoro passando');
  expect(caixa.width).toBeGreaterThanOrEqual(44);
  expect(caixa.height).toBeGreaterThanOrEqual(44);
  await page.mouse.click(caixa.x + caixa.width / 2, caixa.y + caixa.height / 2);
  await passar(page, 100);
}

test.describe('Teimosia', () => {
  test.slow();

  test('as duas primeiras repetições são normais; no 3º toque o Contador admite e volta ao "quase 23"', async ({
    page,
  }) => {
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);

    await repetir(page);
    await passar(page, 4500);
    await esperarFrase(page, 'Dhuzinhafaz27');
    await expect(confissao(page)).toHaveCount(0);

    await repetir(page);
    await passar(page, 4500);
    await esperarFrase(page, 'Dhuzinhafaz27');
    await expect(confissao(page)).toHaveCount(0);

    await repetir(page);
    await passar(page, 100);
    await expect(confissao(page)).toBeVisible();
    await esperarFrase(page, 'Dhuzinhafazquase23');

    await passar(page, 4000);
    await expect(confissao(page)).toHaveCount(0);
    await esperarFrase(page, 'Dhuzinhafazquase23');
  });

  test('a contagem zera depois da Teimosia: mais duas repetições normais antes da próxima', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);
    await teimar(page);
    await passar(page, 4000);

    await repetir(page);
    await repetir(page);
    await passar(page, 100);
    await expect(confissao(page)).toHaveCount(0);

    await repetir(page);
    await passar(page, 100);
    await expect(confissao(page)).toBeVisible();
  });

  test('a contagem zera ao recarregar a página', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);
    await repetir(page);
    await repetir(page);

    await page.reload();
    await passar(page, 2000);
    await entrarPelaIntro(page);
    await repetir(page);
    await passar(page, 100);

    await expect(confissao(page)).toHaveCount(0);
  });

  test('a confissão da Teimosia não fica coberta pelo adesivo da Quarta rosa', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);
    await teimar(page);

    const frase = confissao(page);
    const adesivo = page.getByRole('button', { name: exemplo.easterEggs.quartaRosa.adesivo });
    await expect(frase).toBeVisible();
    await expect(adesivo).toBeVisible();

    const caixaDaFrase = await frase.boundingBox();
    const caixaDoAdesivo = await adesivo.boundingBox();
    expect(caixaDaFrase).not.toBeNull();
    expect(caixaDoAdesivo).not.toBeNull();
    expect(caixaDoAdesivo!.y).toBeGreaterThan(caixaDaFrase!.y + caixaDaFrase!.height);
  });
});

test.describe('Easter eggs', () => {
  test('o cartão de Regras dá uma dica por Easter egg, e o placar começa em 0/7', async ({
    page,
  }) => {
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);

    const cartao = page.getByRole('region', { name: regras.titulo });
    await expect(cartao.getByRole('listitem')).toHaveCount(EASTER_EGGS.length);
    await expect(cartao.getByRole('listitem').nth(2)).toHaveText(
      new RegExp(`${regras.regra} 3:\\s*${regras.dicas.lumos}`),
    );
    await expect(placar(page)).toHaveText(textoDoPlacar(0));
  });

  test('a Teimosia é um Acerto: verde, som e 1/7 no placar', async ({ page }) => {
    const audio = await simularAudio(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);
    await repetir(page);
    await repetir(page);
    await passar(page, 100);
    const antes = (await audio()).notas;

    await repetir(page);
    await passar(page, 100);

    await expect(anuncio(page)).toBeVisible();
    await expect(anuncio(page)).toHaveCSS('color', 'rgb(198, 255, 58)');
    // O clique do toque e o som do Acerto.
    expect((await audio()).notas).toBeGreaterThan(antes + 1);
    await expect(placar(page)).toHaveText(textoDoPlacar(1));
  });

  test('o placar continua depois de recarregar a página', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);
    await teimar(page);
    await expect(placar(page)).toHaveText(textoDoPlacar(1));

    await page.reload();
    await passar(page, 2000);
    await entrarPelaIntro(page);

    await expect(placar(page)).toHaveText(textoDoPlacar(1));
  });

  test('repetir a Teimosia não soma de novo', async ({ page }) => {
    // Duas Teimosias inteiras: quase um minuto de animação no relógio simulado.
    test.slow();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);
    await teimar(page);
    await passar(page, 4000);

    await teimar(page);

    await expect(confissao(page)).toBeVisible();
    await expect(placar(page)).toHaveText(textoDoPlacar(1));
    await expect(anuncio(page)).toHaveCount(0);
  });
});

test.describe('Por que roxo?', () => {
  test('tocar na amostra roxa revela o porquê e é um Acerto', async ({ page }) => {
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);
    await expect(page.getByText(exemplo.easterEggs.porQueRoxo)).toHaveCount(0);

    await tocar(page.getByRole('button', AMOSTRA));

    await expect(page.getByText(exemplo.easterEggs.porQueRoxo)).toBeVisible();
    await expect(anuncio(page)).toBeVisible();
    await expect(placar(page)).toHaveText(textoDoPlacar(1));
  });
});

test.describe('Anúncio do Acerto', () => {
  test('com a tela do Player sob o alto da página, o anúncio não fica por cima do vídeo', async ({
    page,
    isMobile,
  }) => {
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);
    const tela = page.getByTestId('tela-do-player');

    // O pior caso: a tela do Player encostada no alto, bem onde o anúncio costuma ficar.
    await tela.evaluate((no) => no.scrollIntoView({ block: 'start' }));
    await passar(page, 100);
    if (isMobile) {
      // Sem isto o teste passaria à toa: o selo, no seu lugar de sempre, cairia sobre o vídeo.
      const antes = (await tela.boundingBox())!;
      const { largura } = await page.evaluate(() => ({ largura: innerWidth }));
      expect(antes.y).toBeLessThanOrEqual(12);
      expect(antes.y + antes.height).toBeGreaterThan(48);
      expect(antes.x).toBeLessThanOrEqual(largura / 2);
      expect(antes.x + antes.width).toBeGreaterThanOrEqual(largura / 2);
    }
    // O clique vem do DOM: o botão está fora da tela depois dessa rolagem.
    await page.getByRole('button', AMOSTRA).evaluate((no) => (no as HTMLElement).click());
    await passar(page, 100);

    await expect(anuncio(page)).toBeVisible();
    const selo = (await anuncio(page).boundingBox())!;
    const video = (await tela.boundingBox())!;
    const seCruzam =
      selo.x < video.x + video.width &&
      video.x < selo.x + selo.width &&
      selo.y < video.y + video.height &&
      video.y < selo.y + selo.height;
    expect(seCruzam).toBe(false);
  });
});

test.describe('Ohana', () => {
  test('a ponta dobrada na capa da agenda esconde o "Ohana" e é um Acerto', async ({ page }) => {
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);
    const agenda = page.getByRole('region', { name: exemplo.depoimentos.agenda });
    await expect(agenda.getByText(exemplo.easterEggs.ohana.frase)).toHaveCount(0);

    await tocar(agenda.getByRole('button', { name: exemplo.easterEggs.ohana.dobra }));

    await expect(agenda.getByText(exemplo.easterEggs.ohana.frase)).toBeVisible();
    await expect(placar(page)).toHaveText(textoDoPlacar(1));
  });
});

test.describe('Quarta rosa', () => {
  // O navegador em UTC: a quarta tem de ser a de Brasília, não a do aparelho.
  test.use({ timezoneId: 'UTC' });

  const ROSA = '#ff4fa8';
  const MALVA = '#b0558f';
  const ADESIVO = { name: exemplo.easterEggs.quartaRosa.adesivo };

  /** A cor do meio do crepúsculo: malva nos outros dias, rosa na Quarta. */
  async function corDoCrepusculo(page: Page): Promise<string> {
    return page
      .locator('dhu-ceu')
      .evaluate((ceu) => getComputedStyle(ceu).getPropertyValue('--crepusculo-malva').trim());
  }

  test('numa quarta, o site fica rosa sozinho e isso é um Acerto', async ({ page }) => {
    await abrirParado(page, emBrasilia('2026-12-30T10:00:00'));
    expect(await corDoCrepusculo(page)).toBe(ROSA);

    await entrarPelaIntro(page);

    expect(await corDoCrepusculo(page)).toBe(ROSA);
    await expect(anuncio(page)).toBeVisible();
    await expect(placar(page)).toHaveText(textoDoPlacar(1));
  });

  test('se virar quarta com a Dhu no Perfil, o rosa chega e conta', async ({ page }) => {
    await abrirParado(page, emBrasilia('2026-12-29T23:59:50'));
    await entrarPelaIntro(page);
    expect(await corDoCrepusculo(page)).toBe(MALVA);

    await passar(page, 15_000);

    expect(await corDoCrepusculo(page)).toBe(ROSA);
    await expect(placar(page)).toHaveText(textoDoPlacar(1));
  });

  test('a quarta é a do fuso do site: terça 22h em Brasília não é rosa', async ({ page }) => {
    await abrirParado(page, emBrasilia('2026-12-29T22:00:00'));
    await entrarPelaIntro(page);

    expect(await corDoCrepusculo(page)).toBe(MALVA);
    await expect(placar(page)).toHaveText(textoDoPlacar(0));
  });

  test('em outro dia, o adesivo deixa o site rosa por um momento e é um Acerto', async ({
    page,
  }) => {
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);
    expect(await corDoCrepusculo(page)).toBe(MALVA);

    await tocar(page.getByRole('button', ADESIVO));

    expect(await corDoCrepusculo(page)).toBe(ROSA);
    await expect(placar(page)).toHaveText(textoDoPlacar(1));

    await passar(page, 5000);
    expect(await corDoCrepusculo(page)).toBe(MALVA);
  });
});

test.describe('Muitas horas depois…', () => {
  const CARTAO = exemplo.easterEggs.muitasHorasDepois.cartao;

  test('voltar depois do tempo mínimo fora mostra o cartão de passagem de tempo, um Acerto', async ({
    page,
  }) => {
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);

    // O tempo mínimo fora do conteúdo de exemplo é de 60 s.
    await ficarFora(page, 61_000);

    await expect(page.getByText(CARTAO)).toBeVisible();
    await expect(placar(page)).toHaveText(textoDoPlacar(1));

    await passar(page, 5000);
    await expect(page.getByText(CARTAO)).toHaveCount(0);
  });

  test('uma saída rápida não mostra o cartão', async ({ page }) => {
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);

    await ficarFora(page, 30_000);

    await expect(page.getByText(CARTAO)).toHaveCount(0);
    await expect(placar(page)).toHaveText(textoDoPlacar(0));
  });
});

test.describe('Meteoro', () => {
  test('tocar no meteoro que passa mostra "faça um pedido" e é um Acerto', async ({ page }) => {
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);
    await expect(meteoro(page)).toHaveCount(0);

    // A primeira passagem começa 8 s depois de entrar e cruza o Céu em 3 s.
    await passar(page, 9500);
    await tocarNoMeteoro(page);

    await expect(page.getByText(exemplo.easterEggs.meteoro.pedido)).toBeVisible();
    await expect(placar(page)).toHaveText(textoDoPlacar(1));
  });

  test('o meteoro vai embora se ninguém tocar nele', async ({ page }) => {
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);
    await passar(page, 9500);
    await expect(meteoro(page)).toBeVisible();

    await passar(page, 2000);

    await expect(meteoro(page)).toHaveCount(0);
  });

  test('o meteoro não segura o toque de quem está embaixo dele', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);
    await passar(page, 8500);
    await expect(meteoro(page)).toBeVisible();

    await expect(meteoro(page)).toHaveCSS('pointer-events', 'none');
  });
});

test.describe('Lumos', () => {
  const FRASE = exemplo.easterEggs.lumos.frase;

  interface Retangulo {
    left: number;
    top: number;
    right: number;
    bottom: number;
  }

  function seCruzam(a: Retangulo, b: Retangulo): boolean {
    return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  }

  async function caixaDoTextoDoLumos(page: Page): Promise<Retangulo> {
    const caixa = await page.locator('dhu-lumos .revelacao .texto').boundingBox();
    if (!caixa) throw new Error('o texto do Lumos não está visível');
    return {
      left: caixa.x,
      top: caixa.y,
      right: caixa.x + caixa.width,
      bottom: caixa.y + caixa.height,
    };
  }

  async function caixasPorSeletor(
    page: Page,
    seletor: string,
    exigirOpacidade = true,
  ): Promise<Array<{ seletor: string; caixa: Retangulo }>> {
    return page.evaluate(
      ({ seletor, exigirOpacidade }) => {
        const resultado: Array<{ seletor: string; caixa: Retangulo }> = [];
        for (const elemento of document.querySelectorAll(seletor)) {
          const estilo = getComputedStyle(elemento);
          if (estilo.display === 'none' || estilo.visibility === 'hidden') continue;
          if (exigirOpacidade && parseFloat(estilo.opacity) === 0) continue;
          const r = elemento.getBoundingClientRect();
          if (r.width <= 0 || r.height <= 0) continue;
          resultado.push({
            seletor: elemento.tagName.toLowerCase() + (elemento.className ? '.' + String(elemento.className).trim().replace(/\s+/g, '.') : ''),
            caixa: { left: r.left, top: r.top, right: r.right, bottom: r.bottom },
          });
        }
        return resultado;
      },
      { seletor, exigirOpacidade },
    );
  }

  test('segurar o dedo no Céu acende a varinha, revela a frase do Autor e é um Acerto', async ({
    page,
  }) => {
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);

    // O toque longo do conteúdo de exemplo é de 0,8 s.
    await segurarNoCeu(page, 900);

    await expect(page.getByText(FRASE)).toBeVisible();
    await expect(page.getByText(exemplo.easterEggs.lumos.provisorio!)).toBeVisible();
    await expect(placar(page)).toHaveText(textoDoPlacar(1));

    await page.mouse.up();
    await passar(page, 100);
    await expect(page.getByText(FRASE)).toHaveCount(0);
  });

  test('um toque curto no Céu não acende nada', async ({ page }) => {
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);

    await segurarNoCeu(page, 500);
    await page.mouse.up();
    await passar(page, 1000);

    await expect(page.getByText(FRASE)).toHaveCount(0);
    await expect(placar(page)).toHaveText(textoDoPlacar(0));
  });

  test('segurar em cima de um cartão não é segurar no Céu', async ({ page }) => {
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);
    const cartao = page.getByRole('region', { name: regras.titulo });
    await cartao.scrollIntoViewIfNeeded();
    const caixa = await cartao.boundingBox();
    if (!caixa) throw new Error('as Regras não estão na tela');

    await page.mouse.move(caixa.x + caixa.width / 2, caixa.y + caixa.height / 2);
    await page.mouse.down();
    await passar(page, 1500);

    await expect(page.getByText(FRASE)).toHaveCount(0);
  });

  test('com Céu livre natural em #creditos, fica no vão sem abrir o Céu nem sobrepor nada', async ({
    page,
  }) => {
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);

    const ponto = await page.evaluate(() => {
      const linhas = document.querySelector('#creditos dhu-creditos .linhas');
      const fim = document.querySelector('#creditos dhu-creditos .fim');
      if (!linhas || !fim) return undefined;
      const rl = linhas.getBoundingClientRect();
      const rf = fim.getBoundingClientRect();
      const meioDoVao = (rl.bottom + rf.top) / 2;
      scrollTo(0, Math.max(0, window.scrollY + meioDoVao - innerHeight / 2));
      return { x: innerWidth / 2, y: innerHeight / 2 };
    });
    expect(ponto).toBeDefined();
    await passar(page, 150);

    await page.mouse.move(ponto!.x, ponto!.y);
    await page.mouse.down();
    await passar(page, 900);

    await expect(page.getByText(FRASE)).toBeVisible();
    await expect(page.locator('dhu-perfil')).not.toHaveClass(/ceu-aberto/);

    const lumos = await caixaDoTextoDoLumos(page);
    const obstaculos = [
      ...(await caixasPorSeletor(
        page,
        'main.perfil section.secao > :not(dhu-creditos), main.perfil dhu-creditos > *, main.perfil dhu-regras .adesivo, main.perfil dhu-quem-sou-eu .amostra',
        false,
      )),
      ...(await caixasPorSeletor(
        page,
        'dhu-botao-de-som button, dhu-mapa .gatilho:not(.escondido), dhu-anuncio-do-acerto .selo, [data-nada-por-cima]',
        true,
      )),
    ];
    for (const obstaculo of obstaculos) {
      expect(seCruzam(lumos, obstaculo.caixa), `cruzou ${obstaculo.seletor}`).toBe(false);
    }

    await page.mouse.up();
    await passar(page, 100);
    await expect(page.getByText(FRASE)).toHaveCount(0);
  });

  test('sem Céu livre suficiente no #mural do celular, abre o Céu e restaura ao soltar', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'cenário específico da tela estreita do celular');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);

    await page.evaluate(() => {
      const mural = document.querySelector('#mural');
      if (!mural) throw new Error('#mural não encontrado');
      const r = mural.getBoundingClientRect();
      scrollTo(0, Math.max(0, window.scrollY + r.top + r.height * 0.45 - innerHeight / 2));
    });
    await passar(page, 150);

    await segurarNoCeu(page, 900);
    await passar(page, 100);

    await expect(page.getByText(FRASE)).toBeVisible();
    await expect(page.locator('dhu-perfil')).toHaveClass(/ceu-aberto/);

    const opacidadesAbertas = await page.evaluate(() =>
      Array.from(document.querySelectorAll('main.perfil .secao:not(:has([data-nada-por-cima]))')).map(
        (secao) => getComputedStyle(secao).opacity,
      ),
    );
    expect(opacidadesAbertas.length).toBeGreaterThan(0);
    for (const opacidade of opacidadesAbertas) {
      expect(opacidade).toBe('0');
    }

    const lumos = await caixaDoTextoDoLumos(page);
    const fixos = await caixasPorSeletor(
      page,
      'dhu-botao-de-som button, dhu-mapa .gatilho:not(.escondido), dhu-anuncio-do-acerto .selo, [data-nada-por-cima]',
      true,
    );
    for (const fixo of fixos) {
      expect(seCruzam(lumos, fixo.caixa), `cruzou ${fixo.seletor}`).toBe(false);
    }

    await page.mouse.up();
    await passar(page, 150);

    await expect(page.locator('dhu-perfil')).not.toHaveClass(/ceu-aberto/);
    await expect(page.getByText(FRASE)).toHaveCount(0);
    const opacidadesRestauradas = await page.evaluate(() =>
      Array.from(document.querySelectorAll('main.perfil .secao:not(:has([data-nada-por-cima]))')).map(
        (secao) => getComputedStyle(secao).opacity,
      ),
    );
    for (const opacidade of opacidadesRestauradas) {
      expect(opacidade).toBe('1');
    }
  });

  test('com o Player visível e o primeiro selo de Acerto, mantém o vídeo intacto e sem sobreposição', async ({
    page,
  }) => {
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);

    const tela = page.getByTestId('tela-do-player');
    await tela.evaluate((no) => no.scrollIntoView({ block: 'center' }));
    await passar(page, 150);

    await segurarNoCeu(page, 900);
    await passar(page, 150);

    await expect(page.getByText(FRASE)).toBeVisible();
    await expect(anuncio(page)).toBeVisible();

    const video = await tela.evaluate((no) => {
      const r = no.getBoundingClientRect();
      return {
        opacity: getComputedStyle(no).opacity,
        left: r.left,
        top: r.top,
        right: r.right,
        bottom: r.bottom,
        width: r.width,
        height: r.height,
      };
    });
    expect(video.opacity).toBe('1');
    expect(video.width).toBeGreaterThanOrEqual(200);
    expect(video.height).toBeGreaterThanOrEqual(200);

    const lumos = await caixaDoTextoDoLumos(page);
    expect(seCruzam(lumos, video)).toBe(false);

    const fixos = await caixasPorSeletor(
      page,
      'dhu-botao-de-som button, dhu-mapa .gatilho:not(.escondido), dhu-anuncio-do-acerto .selo',
      true,
    );
    for (const fixo of fixos) {
      expect(seCruzam(lumos, fixo.caixa), `cruzou ${fixo.seletor}`).toBe(false);
    }

    await page.mouse.up();
    await passar(page, 100);
  });
});

test.describe('Placar completo', () => {
  test.slow();

  test('os sete Easter eggs numa visita levam o placar a 7/7', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    // Numa quarta: o rosa já conta ao entrar.
    await abrirParado(page, emBrasilia('2026-12-30T10:00:00'));
    await entrarPelaIntro(page);
    await expect(placar(page)).toHaveText(textoDoPlacar(1));

    await passar(page, 9500);
    await tocarNoMeteoro(page);
    await teimar(page);
    await tocar(page.getByRole('button', AMOSTRA));
    await tocar(page.getByRole('button', { name: exemplo.easterEggs.ohana.dobra }));
    await segurarNoCeu(page, 900);
    await page.mouse.up();
    await ficarFora(page, 61_000);

    await expect(placar(page)).toHaveText(textoDoPlacar(EASTER_EGGS.length));
    await expect(page.getByRole('region', { name: regras.titulo }).getByText('✓')).toHaveCount(
      EASTER_EGGS.length,
    );
  });
});
