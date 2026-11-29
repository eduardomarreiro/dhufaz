import { Page, expect, test } from '@playwright/test';
import { abrirParado, emBrasilia, entrarPelaIntro, esperarFrase, passar } from './apoio';
import { simularAudio } from './audio-simulado';

const NO_DIA = emBrasilia('2026-12-27T10:00:00');
const REPETIR = { name: 'Repetir o Contador de exemplo' };
const CONFISSAO = 'tá bom, 27… confissão de exemplo';

function confissao(page: Page) {
  return page.getByText(CONFISSAO);
}

/** O anúncio verde do Acerto. */
function anuncio(page: Page) {
  return page.getByRole('status').filter({ hasText: 'Segredo de exemplo encontrado!' });
}

function placar(page: Page) {
  return page.getByTestId('placar');
}

/** Espera a sequência do Contador chegar ao fim e toca no número. */
async function repetir(page: Page): Promise<void> {
  await passar(page, 8000);
  await esperarFrase(page, 'Dhuzinhafazquase23');
  await page.getByRole('button', REPETIR).click();
}

/** Duas repetições normais e o terceiro toque, que é a Teimosia. */
async function teimar(page: Page): Promise<void> {
  await repetir(page);
  await repetir(page);
  await repetir(page);
  await passar(page, 100);
}

test.describe('Teimosia', () => {
  test.slow();

  test('as duas primeiras repetições são normais; no 3º toque o Contador admite e volta ao "quase 23"', async ({
    page,
  }) => {
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);

    await repetir(page);
    await passar(page, 4500);
    await esperarFrase(page, 'Dhuzinhafaz27');
    await expect(confissao(page)).toHaveCount(0);

    await repetir(page);
    await passar(page, 4500);
    await esperarFrase(page, 'Dhuzinhafaz27');
    await expect(confissao(page)).toHaveCount(0);

    await repetir(page);
    await passar(page, 100);
    await expect(confissao(page)).toBeVisible();
    await esperarFrase(page, 'Dhuzinhafazquase23');

    await passar(page, 4000);
    await expect(confissao(page)).toHaveCount(0);
    await esperarFrase(page, 'Dhuzinhafazquase23');
  });

  test('a contagem zera depois da Teimosia: mais duas repetições normais antes da próxima', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);
    await teimar(page);
    await passar(page, 4000);

    await repetir(page);
    await repetir(page);
    await passar(page, 100);
    await expect(confissao(page)).toHaveCount(0);

    await repetir(page);
    await passar(page, 100);
    await expect(confissao(page)).toBeVisible();
  });

  test('a contagem zera ao recarregar a página', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);
    await repetir(page);
    await repetir(page);

    await page.reload();
    await passar(page, 2000);
    await entrarPelaIntro(page);
    await repetir(page);
    await passar(page, 100);

    await expect(confissao(page)).toHaveCount(0);
  });
});

test.describe('Easter eggs', () => {
  test('o cartão de Regras dá uma dica por Easter egg, e o placar começa em 0/7', async ({
    page,
  }) => {
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);

    const regras = page.getByRole('region', { name: 'Regras de exemplo' });
    await expect(regras.getByRole('listitem')).toHaveCount(7);
    await expect(regras.getByRole('listitem').nth(2)).toHaveText(
      /Regra de exemplo nº 3:\s*dica de exemplo do Lumos/,
    );
    await expect(placar(page)).toHaveText('segredos de exemplo encontrados: 0/7');
  });

  test('a Teimosia é um Acerto: verde, som e 1/7 no placar', async ({ page }) => {
    const audio = await simularAudio(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);
    await repetir(page);
    await repetir(page);
    await passar(page, 100);
    const antes = (await audio()).notas;

    await repetir(page);
    await passar(page, 100);

    await expect(anuncio(page)).toBeVisible();
    await expect(anuncio(page)).toHaveCSS('color', 'rgb(198, 255, 58)');
    // O clique do toque e o som do Acerto.
    expect((await audio()).notas).toBeGreaterThan(antes + 1);
    await expect(placar(page)).toHaveText('segredos de exemplo encontrados: 1/7');
  });

  test('o placar continua depois de recarregar a página', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);
    await teimar(page);
    await expect(placar(page)).toHaveText('segredos de exemplo encontrados: 1/7');

    await page.reload();
    await passar(page, 2000);
    await entrarPelaIntro(page);

    await expect(placar(page)).toHaveText('segredos de exemplo encontrados: 1/7');
  });

  test('repetir a Teimosia não soma de novo', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await abrirParado(page, NO_DIA);
    await entrarPelaIntro(page);
    await teimar(page);
    await passar(page, 4000);

    await teimar(page);

    await expect(confissao(page)).toBeVisible();
    await expect(placar(page)).toHaveText('segredos de exemplo encontrados: 1/7');
    await expect(anuncio(page)).toHaveCount(0);
  });
});
