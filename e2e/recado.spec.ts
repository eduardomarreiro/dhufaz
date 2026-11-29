import { expect, test } from '@playwright/test';
import { abrirEm, emBrasilia, entrarPelaIntro } from './apoio';

const NO_DIA = emBrasilia('2026-12-27T10:00:00');

test.describe('Recado e créditos', () => {
  test.beforeEach(async ({ page }) => {
    await abrirEm(page, NO_DIA);
    await entrarPelaIntro(page);
  });

  test('o Recado vem do conteúdo, assinado, com a marca de provisório à vista', async ({
    page,
  }) => {
    const recado = page.getByRole('region', { name: 'Aquele em que o Recado de exemplo é lido' });

    await expect(recado.getByText('Primeiro parágrafo de exemplo do Recado.')).toBeVisible();
    await expect(recado.getByText('Segundo parágrafo de exemplo.')).toBeVisible();
    await expect(recado.getByText('Assinatura de exemplo')).toBeVisible();
    await expect(recado.getByText('Recado provisório de exemplo')).toBeVisible();
  });

  test('os créditos do episódio vêm depois do Recado', async ({ page }) => {
    const recado = page.getByRole('region', { name: 'Aquele em que o Recado de exemplo é lido' });
    const creditos = page.getByRole('region', {
      name: 'Aquele em que os créditos de exemplo sobem',
    });

    await expect(creditos.getByText('Função A de exemplo')).toBeVisible();
    await expect(creditos.getByText('Nome A de exemplo')).toBeVisible();
    await expect(creditos.getByText('Função B de exemplo')).toBeVisible();
    await expect(creditos.getByText('Nome C de exemplo')).toBeVisible();

    const caixaDoRecado = await recado.boundingBox();
    const caixaDosCreditos = await creditos.boundingBox();
    expect(caixaDosCreditos!.y).toBeGreaterThanOrEqual(caixaDoRecado!.y + caixaDoRecado!.height);
  });

  test('a página termina com um seco "Isso é tudo."', async ({ page }) => {
    const fim = page.getByText('Isso é tudo.', { exact: true });
    await fim.scrollIntoViewIfNeeded();
    await expect(fim).toBeVisible();

    const textoDaPagina = await page.locator('body').innerText();
    expect(textoDaPagina.trimEnd().endsWith('Isso é tudo.')).toBe(true);
  });
});
