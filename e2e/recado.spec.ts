import { expect, test } from '@playwright/test';
import { abrirEm, emBrasilia, entrarPelaIntro, exemplo } from './apoio';

const NO_DIA = emBrasilia('2026-12-27T10:00:00');

test.describe('Recado e créditos', () => {
  test.beforeEach(async ({ page }) => {
    await abrirEm(page, NO_DIA);
    await entrarPelaIntro(page);
  });

  test('o Recado vem do conteúdo, assinado, com a marca de provisório à vista', async ({
    page,
  }) => {
    const recado = page.getByRole('region', { name: exemplo.perfil.cartoesDeTitulo.recado });

    await expect(recado.getByText(exemplo.recado.paragrafos[0])).toBeVisible();
    await expect(recado.getByText(exemplo.recado.paragrafos[1])).toBeVisible();
    await expect(recado.getByText(exemplo.recado.assinatura!)).toBeVisible();
    await expect(recado.getByText(exemplo.recado.provisorio!)).toBeVisible();
  });

  test('os créditos do episódio vêm depois do Recado', async ({ page }) => {
    const recado = page.getByRole('region', { name: exemplo.perfil.cartoesDeTitulo.recado });
    const creditos = page.getByRole('region', {
      name: exemplo.perfil.cartoesDeTitulo.creditos,
    });

    await expect(creditos.getByText(exemplo.creditos.linhas[0].funcao)).toBeVisible();
    await expect(creditos.getByText(exemplo.creditos.linhas[0].nomes[0])).toBeVisible();
    await expect(creditos.getByText(exemplo.creditos.linhas[1].funcao)).toBeVisible();
    await expect(creditos.getByText(exemplo.creditos.linhas[1].nomes[1])).toBeVisible();

    const caixaDoRecado = await recado.boundingBox();
    const caixaDosCreditos = await creditos.boundingBox();
    expect(caixaDosCreditos!.y).toBeGreaterThanOrEqual(caixaDoRecado!.y + caixaDoRecado!.height);
  });

  test('a página termina com um seco "Isso é tudo."', async ({ page }) => {
    const fim = page.getByText(exemplo.creditos.fim, { exact: true });
    await fim.scrollIntoViewIfNeeded();
    await expect(fim).toBeVisible();

    const textoDaPagina = await page.locator('body').innerText();
    expect(textoDaPagina.trimEnd().endsWith(exemplo.creditos.fim)).toBe(true);
  });
});
