import { expect, test } from '@playwright/test';
import { abrirParado, emBrasilia, entrarPelaIntro, esperarFrase, passar } from './apoio';

const NO_DIA = emBrasilia('2026-12-27T10:00:00');

test.describe('Intro', () => {
  test('o Perfil abre na Intro, e um único toque leva ao Contador', async ({ page }) => {
    await abrirParado(page, NO_DIA);
    await expect(
      page.getByRole('heading', { name: 'Aquele em que a Intro de exemplo começa' }),
    ).toBeVisible();
    await expect(page.getByTestId('frase-do-contador')).toHaveCount(0);

    await entrarPelaIntro(page);

    await expect(page.getByTestId('frase-do-contador')).toBeVisible();
    await expect(page.getByRole('button', { name: 'entrar de exemplo' })).toHaveCount(0);
  });

  test('"pular intro" é a piada: leva exatamente ao mesmo lugar', async ({ page }) => {
    await abrirParado(page, NO_DIA);

    await page.getByRole('button', { name: 'pular intro de exemplo' }).click();
    await passar(page, 100);

    await expect(page.getByTestId('frase-do-contador')).toBeVisible();
  });
});

test.describe('Contador', () => {
  // A sequência é rodada quadro a quadro, e isso demora mais que o tempo real.
  test.slow();

  test('gira, trava no 27 em verde e termina em "Dhuzinha faz quase 23"', async ({ page }) => {
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);
    const dezena = page.getByTestId('dezena-do-contador');

    // 4,5 s: o Giro já travou e o Acerto está aceso.
    await passar(page, 4500);
    await esperarFrase(page, 'Dhuzinhafaz27');
    await expect(dezena).toHaveCSS('color', 'rgb(198, 255, 58)');

    await passar(page, 3000);
    await esperarFrase(page, 'Dhuzinhafazquase23');
    await expect(page.getByTestId('frase-do-contador')).toContainText('Dhuzinha faz', {
      useInnerText: true,
    });
    await expect(dezena).toHaveCSS('color', 'rgb(239, 230, 255)');
  });

  test('o texto para leitores de tela é sempre a frase final', async ({ page }) => {
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);
    const frase = page.getByText('Dhuzinha faz quase 23', { exact: true });

    await expect(frase).toBeAttached();
    await passar(page, 4500);
    await expect(frase).toBeAttached();
  });

  test('tocar no número no fim repete a sequência inteira', async ({ page }) => {
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);
    await passar(page, 8000);
    await esperarFrase(page, 'Dhuzinhafazquase23');

    await page.getByRole('button', { name: 'Repetir o Contador de exemplo' }).click();

    await passar(page, 4500);
    await esperarFrase(page, 'Dhuzinhafaz27');
    await passar(page, 3000);
    await esperarFrase(page, 'Dhuzinhafazquase23');
  });

  test('tocar no número no meio da sequência não a reinicia', async ({ page }) => {
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);
    await passar(page, 4500);

    await page
      .getByRole('button', { name: 'Repetir o Contador de exemplo' })
      .click({ force: true });
    await passar(page, 3000);

    await esperarFrase(page, 'Dhuzinhafazquase23');
  });

  test('com "reduzir movimento", o estado final aparece de imediato', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await abrirParado(page, NO_DIA);

    await entrarPelaIntro(page);

    await esperarFrase(page, 'Dhuzinhafazquase23');
    await page.getByRole('button', { name: 'Repetir o Contador de exemplo' }).click();
    await passar(page, 100);
    await esperarFrase(page, 'Dhuzinhafazquase23');
  });

  test('a página não rola para os lados durante a sequência', async ({ page }) => {
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);

    for (const trecho of [2000, 2200, 1400, 2000]) {
      await passar(page, trecho);
      const sobra = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(sobra).toBe(0);
    }
  });
});
