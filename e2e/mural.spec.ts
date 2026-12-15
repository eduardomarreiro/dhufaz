import { Locator, Page, expect, test } from '@playwright/test';
import { abrirEm, deslizar, emBrasilia, entrarPelaIntro, exemplo } from './apoio';

const NO_DIA = emBrasilia('2026-12-27T10:00:00');

/** As fotos do conteúdo de exemplo, na ordem do conteúdo. */
const [praia, bolo, show, , estrada] = exemplo.mural.fotos;
const FOTOS = exemplo.mural.fotos.map((foto) => foto.descricao);
const { textos } = exemplo.mural;

test.describe('Mural', () => {
  test('mostra as fotos na ordem do conteúdo', async ({ page }) => {
    const mural = await abrirMural(page);

    await expect(polaroides(mural)).toHaveCount(FOTOS.length);
    for (const [posicao, descricao] of FOTOS.entries()) {
      await expect(polaroides(mural).nth(posicao).getByRole('img')).toHaveAttribute(
        'alt',
        descricao,
      );
    }
  });

  test('a colagem é girada e sobreposta, e fica idêntica depois de recarregar', async ({
    page,
  }) => {
    const mural = await abrirMural(page);
    const antes = await desenhoDaColagem(mural);

    // Cada foto tem a sua inclinação, e alguma encosta na vizinha.
    expect(new Set(antes.map((foto) => foto.transform)).size).toBe(FOTOS.length);
    expect(antes.every((foto) => foto.transform !== 'none')).toBe(true);
    expect(algumaSobreposta(antes)).toBe(true);

    await page.reload();
    await entrarPelaIntro(page);
    await mural.scrollIntoViewIfNeeded();

    expect(await desenhoDaColagem(mural)).toEqual(antes);
  });

  test('as fotos de destaque são maiores que as outras', async ({ page }) => {
    const mural = await abrirMural(page);
    const larguras = (await desenhoDaColagem(mural)).map((foto) => foto.caixa.width);

    // No conteúdo de exemplo, a praia e a formatura são destaque.
    const menorDestaque = Math.min(larguras[0], larguras[3]);
    const maiorComum = Math.max(larguras[1], larguras[2], larguras[4]);
    expect(menorDestaque).toBeGreaterThan(maiorComum * 1.2);
  });

  test('as fotos pedem o tamanho certo, em formato moderno, só quando chegam perto', async ({
    page,
  }) => {
    const pedidos = await servirFotos(page);
    await abrirEm(page, NO_DIA);
    await entrarPelaIntro(page);

    // Sob demanda: quanto antes do Mural o navegador começa a baixar é escolha dele
    // (o WebKit do iPhone começa bem antes), então o teste confere o pedido de "lazy".
    const mural = page.getByRole('region', { name: exemplo.perfil.cartoesDeTitulo.mural });
    const primeira = polaroides(mural).first().getByRole('img');
    for (const foto of await polaroides(mural).getByRole('img').all()) {
      await expect(foto).toHaveAttribute('loading', 'lazy');
    }

    await mural.scrollIntoViewIfNeeded();
    await expect.poll(() => pedidos.length).toBeGreaterThan(0);
    for (const pedido of pedidos) {
      const endereco = new URL(pedido);
      expect(endereco.searchParams.get('auto')).toBe('format');
      expect(Number(endereco.searchParams.get('w'))).toBeGreaterThan(0);
      expect(Number(endereco.searchParams.get('w'))).toBeLessThanOrEqual(1600);
    }
    await expect(primeira).toHaveAttribute('srcset', /w=\d+&.* \d+w, /);
    await expect(primeira).toHaveAttribute('sizes', /.+/);
  });

  test.describe('Visor de câmera digital', () => {
    test('tocar numa foto a abre no visor, com a numeração "N/M"', async ({ page }) => {
      const mural = await abrirMural(page);

      await polaroides(mural).nth(2).click();

      const visor = visorDe(page);
      await expect(visor).toBeVisible();
      await expect(fotoNoVisor(visor)).toHaveAttribute('alt', show.descricao);
      await expect(visor.getByTestId('numeracao-do-visor')).toHaveText('03/05');
    });

    test('os botões da câmera andam pelo álbum, dando a volta nas pontas', async ({ page }) => {
      const mural = await abrirMural(page);
      await polaroides(mural).nth(0).click();
      const visor = visorDe(page);

      await visor.getByRole('button', { name: textos.anterior }).click();
      await esperarFotoNoVisor(visor, estrada.descricao, '05/05');

      await visor.getByRole('button', { name: textos.proxima }).click();
      await esperarFotoNoVisor(visor, praia.descricao, '01/05');

      await visor.getByRole('button', { name: textos.proxima }).click();
      await esperarFotoNoVisor(visor, bolo.descricao, '02/05');
    });

    test('no teclado, as setas navegam e o Esc fecha, voltando à foto vista por último', async ({
      page,
    }) => {
      const mural = await abrirMural(page);
      await polaroides(mural).nth(1).click();
      const visor = visorDe(page);
      await esperarFotoNoVisor(visor, bolo.descricao, '02/05');

      await page.keyboard.press('ArrowRight');
      await esperarFotoNoVisor(visor, show.descricao, '03/05');
      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('ArrowLeft');
      await esperarFotoNoVisor(visor, praia.descricao, '01/05');

      await page.keyboard.press('Escape');
      await expect(visor).toBeHidden();
      await expect(polaroides(mural).nth(0)).toBeFocused();
    });

    test('o botão de desligar fecha o visor', async ({ page }) => {
      const mural = await abrirMural(page);
      await polaroides(mural).nth(3).click();
      const visor = visorDe(page);

      await visor.getByRole('button', { name: textos.proxima }).click();
      await visor.getByRole('button', { name: textos.fechar }).click();

      await expect(visor).toBeHidden();
      await expect(polaroides(mural).nth(4)).toBeFocused();
    });

    test('deslizar o dedo para a esquerda ou para a direita troca de foto', async ({ page }) => {
      const mural = await abrirMural(page);
      await polaroides(mural).nth(1).click();
      const visor = visorDe(page);
      await esperarFotoNoVisor(visor, bolo.descricao, '02/05');

      await deslizar(visor.getByTestId('tela-do-visor'), -120);
      await esperarFotoNoVisor(visor, show.descricao, '03/05');

      await deslizar(visor.getByTestId('tela-do-visor'), 120);
      await esperarFotoNoVisor(visor, bolo.descricao, '02/05');

      // Um toque sem arrastar, ou um arraste mais vertical que lateral, não troca de foto.
      await deslizar(visor.getByTestId('tela-do-visor'), 4);
      await deslizar(visor.getByTestId('tela-do-visor'), 60, 90);
      await esperarFotoNoVisor(visor, bolo.descricao, '02/05');
    });

    test('Legenda, data laranja e crédito aparecem só quando o conteúdo os tem', async ({
      page,
    }) => {
      const mural = await abrirMural(page);
      await polaroides(mural).nth(0).click();
      const visor = visorDe(page);
      const legenda = visor.getByTestId('legenda-da-foto');
      const data = visor.getByTestId('data-da-foto');
      const credito = visor.getByRole('link');

      // A praia tem tudo.
      await expect(legenda).toHaveText(praia.legenda!);
      await expect(data).toHaveText("'19 01 15");
      await expect(data).toHaveCSS('color', 'rgb(255, 154, 46)');
      await expect(visor.getByText(textos.creditoAntes)).toHaveText(
        `${textos.creditoAntes} ${praia.credito!.autor} ${textos.creditoDepois}`,
      );
      await expect(credito).toHaveAttribute('href', praia.credito!.endereco);

      // O bolo não tem nada: nenhum rótulo nem espaço vazio no lugar.
      await page.keyboard.press('ArrowRight');
      await esperarFotoNoVisor(visor, bolo.descricao, '02/05');
      await expect(legenda).toHaveCount(0);
      await expect(data).toHaveCount(0);
      await expect(credito).toHaveCount(0);
      await expect(visor.locator('p')).toHaveCount(0);

      // O show só tem Legenda; a formatura, só data.
      await page.keyboard.press('ArrowRight');
      await expect(legenda).toHaveText(show.legenda!);
      await expect(data).toHaveCount(0);
      await page.keyboard.press('ArrowRight');
      await expect(legenda).toHaveCount(0);
      await expect(data).toHaveText("'21 12 10");
    });

    test('a foto em pé aparece inteira, numa tela em pé; a deitada, numa tela deitada', async ({
      page,
    }) => {
      const mural = await abrirMural(page, { emPe: bolo });
      await polaroides(mural).nth(1).click();
      const visor = visorDe(page);
      const tela = visor.getByTestId('tela-do-visor');
      await esperarFotoNoVisor(visor, bolo.descricao, '02/05');

      await expect.poll(async () => formato(await caixaDe(tela))).toBe('em pé');
      expect(cabeDentro(await caixaDe(fotoNoVisor(visor)), await caixaDe(tela))).toBe(true);

      await page.keyboard.press('ArrowRight');
      await esperarFotoNoVisor(visor, show.descricao, '03/05');
      await expect.poll(async () => formato(await caixaDe(tela))).toBe('deitada');
      expect(cabeDentro(await caixaDe(fotoNoVisor(visor)), await caixaDe(tela))).toBe(true);
    });
  });
});

function visorDe(page: Page): Locator {
  return page.getByRole('dialog', { name: textos.visor });
}

function fotoNoVisor(visor: Locator): Locator {
  return visor.getByTestId('tela-do-visor').getByRole('img');
}

async function esperarFotoNoVisor(visor: Locator, descricao: string, numeracao: string) {
  await expect(fotoNoVisor(visor)).toHaveAttribute('alt', descricao);
  await expect(visor.getByTestId('numeracao-do-visor')).toHaveText(numeracao);
}

interface FotoDesenhada {
  transform: string;
  caixa: { x: number; y: number; width: number; height: number };
}

/**
 * Inclinação e caixa de cada polaroide, relativas à colagem. O mouse sai de cima antes,
 * porque a polaroide sob o mouse se endireita (`:hover`) no desktop.
 */
async function desenhoDaColagem(mural: Locator): Promise<FotoDesenhada[]> {
  await mural.page().mouse.move(0, 0);
  // Espera a polaroide que estava sob o mouse terminar de voltar à inclinação dela.
  await mural
    .page()
    .waitForFunction(() => !document.getAnimations().some((a) => a instanceof CSSTransition));
  return polaroides(mural).evaluateAll((botoes) => {
    const colagem = botoes[0].closest('ul')!.getBoundingClientRect();
    return botoes.map((botao) => {
      const { x, y, width, height } = botao.getBoundingClientRect();
      return {
        transform: getComputedStyle(botao).transform,
        // Arredondada: subpixels mudam entre renderizações sem mudar o layout.
        caixa: {
          x: Math.round(x - colagem.x),
          y: Math.round(y - colagem.y),
          width: Math.round(width),
          height: Math.round(height),
        },
      };
    });
  });
}

function algumaSobreposta(fotos: FotoDesenhada[]): boolean {
  return fotos.some(({ caixa: a }, i) =>
    fotos.some(
      ({ caixa: b }, j) =>
        i !== j &&
        a.x < b.x + b.width &&
        b.x < a.x + a.width &&
        a.y < b.y + b.height &&
        b.y < a.y + a.height,
    ),
  );
}

async function abrirMural(page: Page, opcoes: { emPe?: FotoDeExemplo } = {}): Promise<Locator> {
  await servirFotos(page, opcoes.emPe);
  await abrirEm(page, NO_DIA);
  await entrarPelaIntro(page);
  const mural = page.getByRole('region', { name: exemplo.perfil.cartoesDeTitulo.mural });
  await mural.scrollIntoViewIfNeeded();
  return mural;
}

/** Cada foto do Mural é um botão que abre o visor. */
function polaroides(mural: Locator): Locator {
  return mural.getByTestId('polaroide');
}

/**
 * Os testes não saem para a internet: toda foto do Unsplash vira um PNG local, quadrado.
 * A foto `emPe`, se houver, vira uma imagem de 3×4.
 */
async function servirFotos(page: Page, emPe?: FotoDeExemplo): Promise<string[]> {
  const pedidos: string[] = [];
  await page.route('https://images.unsplash.com/**', (rota) => {
    const endereco = rota.request().url();
    pedidos.push(endereco);
    return emPe && endereco.startsWith(emPe.origem)
      ? rota.fulfill({ contentType: 'image/svg+xml', body: FOTO_EM_PE })
      : rota.fulfill({ contentType: 'image/png', body: PNG_ROXO });
  });
  return pedidos;
}

type FotoDeExemplo = (typeof exemplo.mural.fotos)[number];
type Caixa = { x: number; y: number; width: number; height: number };

async function caixaDe(alvo: Locator): Promise<Caixa> {
  const caixa = await alvo.boundingBox();
  if (!caixa) throw new Error('O elemento não está na tela.');
  return caixa;
}

function formato(caixa: Caixa): 'em pé' | 'deitada' {
  return caixa.height > caixa.width ? 'em pé' : 'deitada';
}

/** Com meio pixel de folga, para o arredondamento do navegador. */
function cabeDentro(dentro: Caixa, fora: Caixa): boolean {
  const folga = 0.5;
  return (
    dentro.x >= fora.x - folga &&
    dentro.y >= fora.y - folga &&
    dentro.x + dentro.width <= fora.x + fora.width + folga &&
    dentro.y + dentro.height <= fora.y + fora.height + folga
  );
}

/** Uma imagem de 300×400 px, roxa. */
const FOTO_EM_PE =
  '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400"><rect width="300" height="400" fill="#6a3fd0"/></svg>';

/** Um PNG de 1×1 px, roxo. */
const PNG_ROXO = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);
