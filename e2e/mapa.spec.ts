import { Page, expect, test } from '@playwright/test';
import { abrirEm, emBrasilia, entrarPelaIntro } from './apoio';

const NO_DIA = emBrasilia('2026-12-27T10:00:00');

const LUGARES = [
  'Aquele em que o Contador de exemplo gira',
  'Aquele em que o Quem sou eu de exemplo aparece',
  'Aquele em que o Mural de exemplo é colado',
  'Aquele em que o Player de exemplo toca',
  'Aquele em que os Depoimentos de exemplo chegam',
  'Aquele em que o Recado de exemplo é lido',
  'Aquele em que os créditos de exemplo sobem',
];

function gatilho(page: Page) {
  return page.getByRole('button', { name: 'Juro de exemplo não fazer nada de bom' });
}

function mapa(page: Page) {
  return page.getByRole('dialog', { name: 'Mapa de exemplo' });
}

test.describe('Mapa', () => {
  test.beforeEach(async ({ page }) => {
    await abrirEm(page, NO_DIA);
    await entrarPelaIntro(page);
  });

  test('"Juro solenemente…" abre o Mapa com as seções do Perfil como lugares', async ({ page }) => {
    await expect(mapa(page)).toBeHidden();

    await gatilho(page).click();

    await expect(mapa(page)).toBeVisible();
    await expect(mapa(page).getByRole('link')).toHaveText(LUGARES.map((nome) => new RegExp(nome)));
  });

  test('"Malfeito feito" fecha o Mapa', async ({ page }) => {
    await gatilho(page).click();
    await expect(mapa(page)).toBeVisible();

    await botaoDeFechar(page).click();

    await expect(mapa(page)).toBeHidden();
    await expect(gatilho(page)).toBeVisible();
  });

  test('as pegadas com "Dhulyanne" marcam a seção onde a Dhu está', async ({ page }) => {
    await gatilho(page).click();
    await expect(lugarAtual(page)).toHaveText(new RegExp(LUGARES[0]));
    await expect(pegadas(page)).toContainText('Dhulyanne de exemplo');
    await botaoDeFechar(page).click();

    await rolarAte(page, 'recado');
    await gatilho(page).click();

    await expect(lugarAtual(page)).toHaveText(new RegExp(LUGARES[5]));
    await expect(pegadas(page)).toHaveCount(1);
  });

  test('tocar num lugar leva direto à seção', async ({ page, isMobile }) => {
    await gatilho(page).click();

    await mapa(page).getByRole('link', { name: LUGARES[4] }).click();

    const depoimentos = page.getByRole('region', { name: LUGARES[4] });
    await expect(depoimentos).toBeInViewport();
    if (isMobile) {
      await expect(mapa(page)).toBeHidden();
    } else {
      await expect(lugarAtual(page)).toHaveText(new RegExp(LUGARES[4]));
    }
  });

  test('no celular, o Mapa cobre a tela', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'só no celular');
    await gatilho(page).click();

    const caixa = await mapa(page).boundingBox();
    const tela = page.viewportSize()!;
    expect(caixa).toEqual({ x: 0, y: 0, width: tela.width, height: tela.height });
  });

  test('no desktop, o Mapa é um painel lateral e o Perfil segue à vista e rolando', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'só no desktop');
    await gatilho(page).click();

    const caixa = (await mapa(page).boundingBox())!;
    const tela = page.viewportSize()!;
    expect(caixa.x).toBe(0);
    expect(caixa.width).toBeLessThan(tela.width / 2);

    await page.mouse.move(tela.width - 300, tela.height / 2);
    await page.mouse.wheel(0, 1500);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
    await expect(mapa(page)).toBeVisible();
  });

  test('no desktop, o Esc fecha o Mapa', async ({ page, isMobile }) => {
    test.skip(isMobile, 'só no desktop');
    await gatilho(page).click();
    await expect(mapa(page)).toBeVisible();

    await page.keyboard.press('Escape');

    await expect(mapa(page)).toBeHidden();
  });

  test('ao fechar, o foco volta para "Juro solenemente…"', async ({ page }) => {
    await gatilho(page).click();
    await botaoDeFechar(page).click();
    await expect(gatilho(page)).toBeFocused();

    await gatilho(page).click();
    await page.keyboard.press('Escape');
    await expect(mapa(page)).toBeHidden();
    await expect(gatilho(page)).toBeFocused();
  });

  test('"Juro solenemente…" some enquanto a tela do Player passa por baixo dele', async ({
    page,
  }) => {
    const tela = page.getByTestId('tela-do-player');

    // O pior caso: a tela do Player encostada no pé da tela do aparelho, atrás do gatilho.
    await tela.evaluate((no) => no.scrollIntoView({ block: 'end' }));
    await page.evaluate(() => new Promise(requestAnimationFrame));
    await expect.poll(() => seCruzam(page)).toBe(false);

    // Rolando aos poucos, o gatilho nunca fica visível por cima da tela.
    for (let passo = 0; passo < 12; passo++) {
      await page.evaluate(() => scrollBy(0, -60));
      await page.evaluate(() => new Promise(requestAnimationFrame));
      expect(await seCruzam(page)).toBe(false);
    }

    // Longe do Player, ele volta.
    await rolarAte(page, 'recado');
    await expect(gatilho(page)).toBeVisible();
  });

  test('os alvos de toque do Mapa têm pelo menos 44 px', async ({ page }) => {
    const gatilhoCaixa = (await gatilho(page).boundingBox())!;
    expect(gatilhoCaixa.height).toBeGreaterThanOrEqual(44);

    await gatilho(page).click();
    const alvos = mapa(page).locator('a, button');
    await expect(alvos).toHaveCount(LUGARES.length + 1);
    for (const alvo of await alvos.all()) {
      const caixa = (await alvo.boundingBox())!;
      expect(caixa.height).toBeGreaterThanOrEqual(44);
      expect(caixa.width).toBeGreaterThanOrEqual(44);
    }
  });

  test('a tinta se desenha ao abrir, mas não com "reduzir movimento"', async ({ page }) => {
    await gatilho(page).click();
    expect(await animacoesNoMapa(page)).toBeGreaterThan(0);
    await botaoDeFechar(page).click();

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await gatilho(page).click();

    await expect(mapa(page)).toBeVisible();
    expect(await animacoesNoMapa(page)).toBe(0);
  });
});

function botaoDeFechar(page: Page) {
  return mapa(page).getByRole('button', { name: 'Malfeito de exemplo feito' });
}

function lugarAtual(page: Page) {
  return mapa(page).locator('a[aria-current="location"]');
}

function pegadas(page: Page) {
  return mapa(page).getByTestId('pegadas');
}

async function rolarAte(page: Page, id: string): Promise<void> {
  await page.evaluate((id) => document.getElementById(id)!.scrollIntoView(), id);
  // O acompanhamento da rolagem roda no quadro seguinte.
  await page.evaluate(() => new Promise(requestAnimationFrame));
}

/** Se o gatilho está visível e cruza a tela do Player. */
async function seCruzam(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    const gatilho = document.querySelector('.gatilho')!;
    if (getComputedStyle(gatilho).visibility === 'hidden') return false;
    const a = gatilho.getBoundingClientRect();
    const b = document.querySelector('[data-testid="tela-do-player"]')!.getBoundingClientRect();
    return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  });
}

async function animacoesNoMapa(page: Page): Promise<number> {
  return mapa(page).evaluate((dialogo) => dialogo.getAnimations({ subtree: true }).length);
}
