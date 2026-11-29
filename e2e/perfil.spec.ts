import { Page, expect, test } from '@playwright/test';
import { abrirEm, emBrasilia, entrarPelaIntro, tituloDoPerfil } from './apoio';

const NO_DIA = emBrasilia('2026-12-27T10:00:00');

test.describe('Perfil', () => {
  test('mostra as seções na ordem, cada uma aberta pelo seu cartão de título', async ({ page }) => {
    await abrirEm(page, NO_DIA);

    await expect(page.getByRole('heading', { level: 2 })).toHaveText([
      'Aquele em que a Intro de exemplo começa',
    ]);

    await entrarPelaIntro(page);

    await expect(page.getByRole('heading', { level: 2 })).toHaveText([
      'Aquele em que o Contador de exemplo gira',
      'Aquele em que o Quem sou eu de exemplo aparece',
      'Aquele em que o Mural de exemplo é colado',
      'Aquele em que o Player de exemplo toca',
      'Aquele em que os Depoimentos de exemplo chegam',
      'Aquele em que o Recado de exemplo é lido',
      'Aquele em que os créditos de exemplo sobem',
    ]);
  });

  test('a aba do navegador diz "Aquele em que a Dhu faz quase 23"', async ({ page }) => {
    await abrirEm(page, NO_DIA);

    await expect(tituloDoPerfil(page)).toBeAttached();
    await expect(page).toHaveTitle('Aquele em que a Dhu faz quase 23');
  });

  test('a página não rola para os lados, do topo ao fim', async ({ page }) => {
    await abrirEm(page, NO_DIA);
    await expect(tituloDoPerfil(page)).toBeAttached();
    expect(await larguraQueSobra(page)).toBe(0);

    await entrarPelaIntro(page);
    expect(await larguraQueSobra(page)).toBe(0);

    await page
      .getByRole('heading', { name: 'Aquele em que os créditos de exemplo sobem' })
      .scrollIntoViewIfNeeded();
    expect(await larguraQueSobra(page)).toBe(0);
  });

  test('o Céu tem meteoros, que somem com "reduzir movimento"', async ({ page }) => {
    await abrirEm(page, NO_DIA);
    await expect(tituloDoPerfil(page)).toBeAttached();
    await expect(page.getByTestId('meteoro')).toHaveCount(3);
    for (const meteoro of await page.getByTestId('meteoro').all()) {
      await expect(meteoro).toBeVisible();
    }

    await page.emulateMedia({ reducedMotion: 'reduce' });

    for (const meteoro of await page.getByTestId('meteoro').all()) {
      await expect(meteoro).toBeHidden();
    }
  });

  test('no desktop, o Player fica numa coluna lateral, ao lado das outras seções', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'só no desktop');
    await abrirEm(page, NO_DIA);
    await entrarPelaIntro(page);

    const player = await page
      .getByRole('region', { name: 'Aquele em que o Player de exemplo toca' })
      .boundingBox();
    const contador = await page
      .getByRole('region', { name: 'Aquele em que o Contador de exemplo gira' })
      .boundingBox();

    expect(player!.x).toBeGreaterThanOrEqual(contador!.x + contador!.width);
    expect(player!.y).toBeLessThan(contador!.y + contador!.height);
  });

  test('no celular, as seções ficam numa coluna só, o Player entre o Mural e os Depoimentos', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'só no celular');
    await abrirEm(page, NO_DIA);
    await entrarPelaIntro(page);

    const mural = await page
      .getByRole('region', { name: 'Aquele em que o Mural de exemplo é colado' })
      .boundingBox();
    const player = await page
      .getByRole('region', { name: 'Aquele em que o Player de exemplo toca' })
      .boundingBox();
    const depoimentos = await page
      .getByRole('region', { name: 'Aquele em que os Depoimentos de exemplo chegam' })
      .boundingBox();

    expect(player!.y).toBeGreaterThanOrEqual(mural!.y + mural!.height);
    expect(depoimentos!.y).toBeGreaterThanOrEqual(player!.y + player!.height);
  });
});

/** Quantos pixels a página tem além da largura da tela (0 = sem rolagem para os lados). */
function larguraQueSobra(page: Page): Promise<number> {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
}
