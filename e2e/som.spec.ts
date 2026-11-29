import { expect, test } from '@playwright/test';
import { abrirParado, emBrasilia, entrarPelaIntro, passar } from './apoio';
import { simularAudio } from './audio-simulado';

const NO_DIA = emBrasilia('2026-12-27T10:00:00');
const DESLIGAR = { name: 'Desligar os sons de exemplo' };
const LIGAR = { name: 'Ligar os sons de exemplo' };
const REPETIR = { name: 'Repetir o Contador de exemplo' };

test.describe('Sons', () => {
  test.slow();

  test('o toque na Intro libera o áudio e toca a abertura', async ({ page }) => {
    const audio = await simularAudio(page);
    await abrirParado(page, NO_DIA);
    expect(await audio()).toEqual({ destravado: false, notas: 0 });

    await entrarPelaIntro(page);

    const depois = await audio();
    expect(depois.destravado).toBe(true);
    expect(depois.notas).toBeGreaterThan(0);
  });

  test('o Acerto e o toque no número têm som', async ({ page }) => {
    const audio = await simularAudio(page);
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);
    const naAbertura = (await audio()).notas;

    await passar(page, 3000);
    expect((await audio()).notas).toBe(naAbertura);
    await passar(page, 1500);
    const noAcerto = (await audio()).notas;
    expect(noAcerto).toBeGreaterThan(naAbertura);

    await passar(page, 3000);
    await page.getByRole('button', REPETIR).click();
    expect((await audio()).notas).toBeGreaterThan(noAcerto);
  });

  test('desligar os sons cala tudo, e a escolha continua depois de recarregar', async ({
    page,
  }) => {
    const audio = await simularAudio(page);
    await abrirParado(page, NO_DIA);
    await page.getByRole('button', DESLIGAR).click();
    await passar(page, 100);
    await expect(page.getByRole('button', LIGAR)).toBeVisible();

    await page.reload();
    await passar(page, 2000);
    await expect(page.getByRole('button', LIGAR)).toBeVisible();
    await entrarPelaIntro(page);
    await passar(page, 4500);

    expect((await audio()).notas).toBe(0);
  });

  test('religar os sons vale na hora', async ({ page }) => {
    const audio = await simularAudio(page);
    await abrirParado(page, NO_DIA);
    await page.getByRole('button', DESLIGAR).click();
    await passar(page, 100);
    await entrarPelaIntro(page);

    await page.getByRole('button', LIGAR).click();
    await passar(page, 100);

    await expect(page.getByRole('button', DESLIGAR)).toBeVisible();
    expect((await audio()).notas).toBeGreaterThan(0);
  });
});
