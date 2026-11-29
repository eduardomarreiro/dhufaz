import { expect, test } from '@playwright/test';
import { abrirEm, emBrasilia, entrarPelaIntro } from './apoio';

const NO_DIA = emBrasilia('2026-12-27T10:00:00');

test.describe('Quem sou eu', () => {
  test.beforeEach(async ({ page }) => {
    await abrirEm(page, NO_DIA);
    await entrarPelaIntro(page);
  });

  test('mostra só os campos preenchidos no conteúdo, com o signo Capricórnio', async ({ page }) => {
    const quemSouEu = page.getByRole('region', {
      name: 'Aquele em que o Quem sou eu de exemplo aparece',
    });

    await expect(quemSouEu.getByRole('term')).toHaveText([
      'apelidos de exemplo',
      'signo de exemplo',
      'frase do perfil de exemplo',
      'humor de hoje de exemplo',
    ]);
    await expect(quemSouEu.getByRole('definition')).toHaveText([
      /Apelido A de exemplo.*Apelido B de exemplo/,
      'Capricórnio',
      'Frase de exemplo do perfil',
      'Humor de exemplo',
    ]);
    await expect(quemSouEu.getByText('paixões de exemplo')).toHaveCount(0);
    await expect(quemSouEu.getByText('música do momento de exemplo')).toHaveCount(0);
  });

  test('tem a amostra da cor roxa ao lado', async ({ page }) => {
    const quemSouEu = page.getByRole('region', {
      name: 'Aquele em que o Quem sou eu de exemplo aparece',
    });

    await expect(quemSouEu.getByRole('button', { name: 'roxo de exemplo' })).toBeVisible();
  });
});
