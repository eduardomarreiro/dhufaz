import { Locator, Page, expect, test } from '@playwright/test';
import { abrirEm, emBrasilia, entrarPelaIntro } from './apoio';
import { fotoDe } from './fotos';
import { simularSupabase } from './supabase-simulado';

const NO_DIA = emBrasilia('2026-12-27T10:00:00');

test.describe('Depoimentos na agenda', () => {
  test('cada Depoimento congelado é uma página, com a 3×4 ou a inicial e o nome assinado', async ({
    page,
  }) => {
    const agenda = await abrirAgenda(page);

    const ana = pagina(agenda, 'Ana de exemplo');
    await expect(ana).toBeAttached();
    await folhearAte(page, agenda, ana);
    await expect(ana.getByText('Primeiro Depoimento de exemplo, com foto.')).toBeVisible();
    const foto = ana.getByRole('img', { name: 'Foto de exemplo de Ana de exemplo' });
    await expect(foto).toBeVisible();
    await expect.poll(() => foto.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(300);

    const beto = pagina(agenda, 'Beto de exemplo');
    await folhearAte(page, agenda, beto);
    await expect(beto.getByText('Segundo Depoimento de exemplo, sem foto.')).toBeVisible();
    await expect(beto.getByRole('img')).toHaveCount(0);
    await expect(beto.getByTestId('inicial')).toHaveText('B');

    const carla = pagina(agenda, 'Carla de exemplo');
    await folhearAte(page, agenda, carla);
    await expect(carla.getByText('E uma segunda linha.')).toBeVisible();
  });

  test('a capa tem o adesivo do sofá', async ({ page }) => {
    const agenda = await abrirAgenda(page);

    await expect(agenda.getByText('Capa de exemplo')).toBeVisible();
    await expect(agenda.getByRole('img', { name: 'Adesivo de exemplo do sofá' })).toBeVisible();
  });

  test('no celular, deslizar o dedo folheia uma página por vez', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'só no celular');
    const agenda = await abrirAgenda(page);
    const folhas = agenda.getByTestId('folhas');

    await expect(agenda.getByText('Capa de exemplo')).toBeInViewport();
    await expect(pagina(agenda, 'Ana de exemplo')).not.toBeInViewport();

    await deslizar(folhas, -120);
    await expect(pagina(agenda, 'Ana de exemplo')).toBeInViewport();
    await expect(agenda.getByText('Capa de exemplo')).not.toBeInViewport();

    await deslizar(folhas, -120);
    await expect(pagina(agenda, 'Beto de exemplo')).toBeInViewport();

    await deslizar(folhas, 120);
    await expect(pagina(agenda, 'Ana de exemplo')).toBeInViewport();

    // Um toque ou um gesto para cima não folheia.
    await deslizar(folhas, 4);
    await deslizar(folhas, -60, 120);
    await expect(pagina(agenda, 'Ana de exemplo')).toBeInViewport();
  });

  test('os botões folheiam e param na primeira e na última página', async ({ page }) => {
    const agenda = await abrirAgenda(page);
    const anterior = agenda.getByRole('button', { name: 'Página de exemplo anterior' });
    const proxima = agenda.getByRole('button', { name: 'Próxima página de exemplo' });

    await expect(anterior).toBeDisabled();
    await folhearAteOFim(agenda);
    await expect(proxima).toBeDisabled();

    await expect(pagina(agenda, 'Carla de exemplo')).toBeInViewport();
    await anterior.click();
    await expect(pagina(agenda, 'Carla de exemplo')).not.toBeInViewport();
    await expect(proxima).toBeEnabled();
  });

  test('no desktop, as páginas ficam abertas lado a lado', async ({ page, isMobile }) => {
    test.skip(isMobile, 'só no desktop');
    const agenda = await abrirAgenda(page);
    const capa = agenda.getByTestId('capa');
    const ana = pagina(agenda, 'Ana de exemplo');

    await expect(capa).toBeInViewport();
    await expect(ana).toBeInViewport();
    const [caixaDaCapa, caixaDaAna] = [(await capa.boundingBox())!, (await ana.boundingBox())!];
    expect(caixaDaAna.x).toBeGreaterThanOrEqual(caixaDaCapa.x + caixaDaCapa.width - 1);
    expect(Math.abs(caixaDaAna.y - caixaDaCapa.y)).toBeLessThan(2);

    await agenda.getByRole('button', { name: 'Próxima página de exemplo' }).click();
    await expect(pagina(agenda, 'Beto de exemplo')).toBeInViewport();
    await expect(pagina(agenda, 'Carla de exemplo')).toBeInViewport();
  });

  test('o Perfil nunca consulta o Supabase', async ({ page }) => {
    const supabase = await simularSupabase(page);
    await servirFotos(page);
    await abrirEm(page, NO_DIA);
    await entrarPelaIntro(page);

    // Rola o Perfil inteiro, folheando a agenda até o fim.
    const agenda = page.getByRole('region', { name: 'Agenda de exemplo' });
    await agenda.scrollIntoViewIfNeeded();
    await folhearAteOFim(agenda);
    await page.getByText('Isso é tudo.').scrollIntoViewIfNeeded();
    await page.waitForLoadState('networkidle');

    expect(supabase.pedidos.map((pedido) => pedido.url())).toEqual([]);
  });
});

async function abrirAgenda(page: Page): Promise<Locator> {
  await servirFotos(page);
  await abrirEm(page, NO_DIA);
  await entrarPelaIntro(page);
  const agenda = page.getByRole('region', { name: 'Agenda de exemplo' });
  await agenda.scrollIntoViewIfNeeded();
  return agenda;
}

/** A página de um Depoimento, achada pelo nome assinado. */
function pagina(agenda: Locator, nome: string): Locator {
  return agenda.getByRole('article', { name: nome, includeHidden: true });
}

async function folhearAte(page: Page, agenda: Locator, alvo: Locator): Promise<void> {
  const proxima = agenda.getByRole('button', { name: 'Próxima página de exemplo' });
  for (let i = 0; i < 10 && !(await estaAberta(alvo)); i++) await proxima.click();
  await expect(alvo).toBeInViewport();
}

async function folhearAteOFim(agenda: Locator): Promise<void> {
  const proxima = agenda.getByRole('button', { name: 'Próxima página de exemplo' });
  await expect(async () => {
    if (await proxima.isEnabled()) await proxima.click({ timeout: 1000 });
    await expect(proxima).toBeDisabled({ timeout: 500 });
  }).toPass();
}

async function estaAberta(alvo: Locator): Promise<boolean> {
  return alvo.evaluate((el) => !el.closest('[inert]'));
}

/** As 3×4 de exemplo não existem no site: o teste as desenha e serve. */
async function servirFotos(page: Page): Promise<void> {
  const foto = await fotoDe(page, 300, 400);
  await page.route('**/depoimentos/exemplo-*.jpg', (rota) =>
    rota.fulfill({ contentType: foto.mimeType, body: foto.buffer }),
  );
}

async function deslizar(alvo: Locator, dx: number, dy = 0): Promise<void> {
  const caixa = (await alvo.boundingBox())!;
  const [x, y] = [caixa.x + caixa.width / 2, caixa.y + caixa.height / 2];
  const dedo = { pointerId: 7, pointerType: 'touch', isPrimary: true, bubbles: true };
  await alvo.dispatchEvent('pointerdown', { ...dedo, clientX: x, clientY: y });
  await alvo.dispatchEvent('pointermove', { ...dedo, clientX: x + dx / 2, clientY: y + dy / 2 });
  await alvo.dispatchEvent('pointerup', { ...dedo, clientX: x + dx, clientY: y + dy });
}
