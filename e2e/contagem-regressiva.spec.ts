import { expect, test } from '@playwright/test';
import { abrirEm, emBrasilia, exemplo, tituloDoPerfil } from './apoio';

test.describe('Contagem Regressiva', () => {
  test('antes de 27/12 mostra quanto falta para o aniversário', async ({ page }) => {
    await abrirEm(page, emBrasilia('2026-12-02T09:47:00'));

    await expect(
      page.getByRole('heading', { name: exemplo.contagemRegressiva.titulo }),
    ).toBeVisible();
    await expect(page.getByRole('timer')).toHaveAccessibleName('em 24 dias, 14 horas e 13 minutos');
    await expect(tituloDoPerfil(page)).toHaveCount(0);
  });

  test('na meia-noite de 27/12 o Perfil aparece sem recarregar', async ({ page }) => {
    await abrirEm(page, emBrasilia('2026-12-26T23:59:00'));
    await expect(page.getByRole('timer')).toHaveAccessibleName('em 0 dias, 0 horas e 1 minuto');

    await page.clock.runFor('01:01');

    await expect(tituloDoPerfil(page)).toBeVisible();
    await expect(page.getByRole('timer')).toHaveCount(0);
  });

  test('depois da data a raiz já abre no Perfil', async ({ page }) => {
    await abrirEm(page, emBrasilia('2027-03-10T15:00:00'));

    await expect(tituloDoPerfil(page)).toBeVisible();
    await expect(page.getByRole('timer')).toHaveCount(0);
  });
});
