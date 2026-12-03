import { expect, test } from '@playwright/test';
import { SEGREDO_DE_EXEMPLO, abrirEm, emBrasilia, tituloDoPerfil } from './apoio';

const ANTES_DA_DATA = emBrasilia('2026-12-10T20:00:00');

test.describe('Prévia secreta', () => {
  test('o link secreto libera o Perfil antes da data', async ({ page }) => {
    await abrirEm(page, ANTES_DA_DATA, `/?previa=${SEGREDO_DE_EXEMPLO}`);

    await expect(tituloDoPerfil(page)).toBeVisible();
    await expect(page.getByRole('timer')).toHaveCount(0);
  });

  test('o link secreto some da barra de endereço depois de usado', async ({ page }) => {
    await abrirEm(page, ANTES_DA_DATA, `/?previa=${SEGREDO_DE_EXEMPLO}`);

    await expect(tituloDoPerfil(page)).toBeVisible();
    await expect(page).toHaveURL(/\/$/);
  });

  test('depois de aberto uma vez, o aparelho continua vendo o Perfil', async ({ page }) => {
    await abrirEm(page, ANTES_DA_DATA, `/?previa=${SEGREDO_DE_EXEMPLO}`);
    await expect(tituloDoPerfil(page)).toBeVisible();

    await page.goto('/');

    await expect(tituloDoPerfil(page)).toBeVisible();
  });

  test('um segredo errado não libera nada', async ({ page }) => {
    await abrirEm(page, ANTES_DA_DATA, '/?previa=chute');

    await expect(page.getByRole('timer')).toBeVisible();
    await expect(tituloDoPerfil(page)).toHaveCount(0);

    await page.goto('/');
    await expect(page.getByRole('timer')).toBeVisible();
  });

  test('sem a prévia, outro aparelho continua na Contagem Regressiva', async ({ browser }) => {
    const aparelhoDoAutor = await browser.newPage();
    await abrirEm(aparelhoDoAutor, ANTES_DA_DATA, `/?previa=${SEGREDO_DE_EXEMPLO}`);
    await expect(tituloDoPerfil(aparelhoDoAutor)).toBeVisible();

    const aparelhoDaDhu = await browser.newPage();
    await abrirEm(aparelhoDaDhu, ANTES_DA_DATA);
    await expect(aparelhoDaDhu.getByRole('timer')).toBeVisible();

    await aparelhoDoAutor.context().close();
    await aparelhoDaDhu.context().close();
  });
});
