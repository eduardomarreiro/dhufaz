import { expect, test } from '@playwright/test';
import { conteudo } from '../src/app/conteudo/conteudo';
import { abrirEm, emBrasilia, esperarFrase, tituloDoPerfil } from './apoio';

/** Roda sobre o build real, para garantir que o conteúdo real renderiza. */
test.describe('Fumaça com o conteúdo real', () => {
  test('a Contagem Regressiva renderiza antes da data', async ({ page }) => {
    await abrirEm(page, emBrasilia('2026-12-06T10:00:00'));

    await expect(
      page.getByRole('heading', { name: conteudo.contagemRegressiva.titulo }),
    ).toBeVisible();
    await expect(page.getByRole('timer')).toHaveAccessibleName('em 20 dias, 14 horas e 0 minutos');
  });

  test('o segredo real libera o Perfil', async ({ page }) => {
    await abrirEm(page, emBrasilia('2026-12-06T10:00:00'), `/?previa=${conteudo.previa.segredo}`);

    await expect(tituloDoPerfil(page)).toBeVisible();
  });

  test('o Perfil renderiza no dia', async ({ page }) => {
    await abrirEm(page, emBrasilia('2026-12-27T00:00:00'));

    await expect(tituloDoPerfil(page)).toBeVisible();
  });

  test('o Player renderiza a Playlist real, com Meteoro primeiro e sem iframe', async ({
    page,
  }) => {
    await abrirEm(page, emBrasilia('2026-12-27T00:00:00'));

    await page.getByRole('button', { name: conteudo.intro.entrar, exact: true }).click();

    const faixas = page.getByRole('list', { name: conteudo.player.textos.playlist });
    await expect(faixas.getByRole('listitem')).toHaveCount(conteudo.player.playlist.length);
    await expect(faixas.getByRole('listitem').first()).toHaveText('Meteoro Luan Santana');
    await expect(page.locator('iframe')).toHaveCount(0);
  });

  test('o Mural renderiza as fotos reais, e cada foto provisória tem crédito', async ({ page }) => {
    await page.route('https://images.unsplash.com/**', (rota) => rota.abort());
    await abrirEm(page, emBrasilia('2026-12-27T00:00:00'));

    await page.getByRole('button', { name: conteudo.intro.entrar, exact: true }).click();

    const fotos = conteudo.mural.fotos;
    expect(fotos.length).toBeGreaterThanOrEqual(10);
    expect(new Set(fotos.map((foto) => foto.id)).size).toBe(fotos.length);
    for (const foto of fotos.filter((foto) => foto.origem.includes('unsplash'))) {
      expect(foto.credito?.autor, foto.id).toBeTruthy();
    }
    const mural = page.getByRole('region', { name: conteudo.perfil.cartoesDeTitulo.mural });
    await expect(mural.getByTestId('polaroide')).toHaveCount(fotos.length);

    await mural.getByTestId('polaroide').first().click();
    await expect(page.getByRole('dialog', { name: conteudo.mural.textos.visor })).toBeVisible();
  });

  test('a Intro leva ao Contador, que chega à frase final', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await abrirEm(page, emBrasilia('2026-12-27T00:00:00'));

    await page.getByRole('button', { name: conteudo.intro.entrar, exact: true }).click();

    await esperarFrase(page, 'Dhuzinhafazquase23');
  });

  test('o Quem sou eu, o Recado e o "Isso é tudo." renderizam com o conteúdo real', async ({
    page,
  }) => {
    await abrirEm(page, emBrasilia('2026-12-27T00:00:00'));

    await page.getByRole('button', { name: conteudo.intro.entrar, exact: true }).click();

    const { cartoesDeTitulo } = conteudo.perfil;
    const quemSouEu = page.getByRole('region', { name: cartoesDeTitulo.quemSouEu });
    await expect(quemSouEu.getByText(conteudo.quemSouEu.signo)).toBeAttached();
    await expect(
      quemSouEu.getByRole('button', { name: conteudo.quemSouEu.amostra }),
    ).toBeAttached();

    const recado = page.getByRole('region', { name: cartoesDeTitulo.recado });
    for (const paragrafo of conteudo.recado.paragrafos) {
      await expect(recado.getByText(paragrafo)).toBeAttached();
    }
    await expect(page.getByText(conteudo.creditos.fim, { exact: true })).toBeAttached();
  });

  test('o favicon da aba e o ícone de toque estão declarados e acessíveis', async ({ request }) => {
    const pagina = await request.get('/');
    expect(pagina.status()).toBe(200);
    const html = await pagina.text();
    expect(html).toContain('href="favicon.ico"');
    expect(html).toContain('href="favicon-32x32.png"');
    expect(html).toContain('href="apple-touch-icon.png"');

    const ico = await request.get('/favicon.ico');
    expect(ico.status()).toBe(200);
    const corpoIco = await ico.body();
    expect(corpoIco.length).toBeGreaterThan(0);
    expect(corpoIco.subarray(0, 4)).toEqual(Buffer.from([0x00, 0x00, 0x01, 0x00]));

    for (const caminho of ['/favicon-32x32.png', '/apple-touch-icon.png']) {
      const resposta = await request.get(caminho);
      expect(resposta.status(), caminho).toBe(200);
      const corpo = await resposta.body();
      expect(corpo.length, caminho).toBeGreaterThan(0);
      expect(corpo.subarray(0, 8), caminho).toEqual(
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      );
    }
  });
});
