import { expect, test } from '@playwright/test';
import { abrirEm, emBrasilia } from './apoio';

test.describe('Fora dos buscadores', () => {
  test('a página pré-renderizada já sai com noindex, nofollow', async ({ request }) => {
    const resposta = await request.get('/');
    const html = await resposta.text();

    expect(html).toMatch(/<meta name="robots" content="noindex, nofollow"\s*\/?>/);
  });

  for (const [momento, instante] of [
    ['na Contagem Regressiva', emBrasilia('2026-12-02T12:00:00')],
    ['no Perfil', emBrasilia('2026-12-27T08:00:00')],
  ] as const) {
    test(`a página tem noindex, nofollow ${momento}`, async ({ page }) => {
      await abrirEm(page, instante);

      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        'content',
        'noindex, nofollow',
      );
    });
  }

  test('o Convite também sai com noindex, nofollow', async ({ request }) => {
    const resposta = await request.get('/convite/');

    expect(await resposta.text()).toMatch(/<meta name="robots" content="noindex, nofollow"\s*\/?>/);
  });

  test('o robots.txt bloqueia tudo', async ({ request }) => {
    const resposta = await request.get('/robots.txt');

    expect(resposta.ok()).toBe(true);
    const linhas = (await resposta.text()).split(/\r?\n/).map((l) => l.trim());
    expect(linhas).toContain('User-agent: *');
    expect(linhas).toContain('Disallow: /');
  });
});
