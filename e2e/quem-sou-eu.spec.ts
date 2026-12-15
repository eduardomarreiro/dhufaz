import { expect, test } from '@playwright/test';
import { abrirEm, emBrasilia, entrarPelaIntro, exemplo } from './apoio';

const NO_DIA = emBrasilia('2026-12-27T10:00:00');

test.describe('Quem sou eu', () => {
  test.beforeEach(async ({ page }) => {
    await abrirEm(page, NO_DIA);
    await entrarPelaIntro(page);
  });

  test('mostra só os campos preenchidos no conteúdo, com o signo Capricórnio', async ({ page }) => {
    const quemSouEu = page.getByRole('region', {
      name: exemplo.perfil.cartoesDeTitulo.quemSouEu,
    });

    const { rotulos } = exemplo.quemSouEu;
    const [apelidoA, apelidoB] = exemplo.quemSouEu.apelidos;

    await expect(quemSouEu.getByRole('term')).toHaveText([
      rotulos.apelidos,
      rotulos.signo,
      rotulos.frase,
      rotulos.humor,
    ]);
    await expect(quemSouEu.getByRole('definition')).toHaveText([
      new RegExp(`${apelidoA}.*${apelidoB}`),
      exemplo.quemSouEu.signo,
      exemplo.quemSouEu.frase,
      exemplo.quemSouEu.humor,
    ]);
    await expect(quemSouEu.getByText(rotulos.paixoes)).toHaveCount(0);
    await expect(quemSouEu.getByText(rotulos.musicaDoMomento)).toHaveCount(0);
  });

  test('tem a amostra da cor roxa ao lado', async ({ page }) => {
    const quemSouEu = page.getByRole('region', {
      name: exemplo.perfil.cartoesDeTitulo.quemSouEu,
    });

    await expect(quemSouEu.getByRole('button', { name: exemplo.quemSouEu.amostra })).toBeVisible();
  });
});
