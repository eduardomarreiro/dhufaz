import { Page, expect, test } from '@playwright/test';
import { abrirEm, emBrasilia } from './apoio';
import { fotoDe, medidasDoJpeg } from './fotos';
import { CHAVE_SIMULADA, SupabaseSimulado, simularSupabase } from './supabase-simulado';

const ANTES_DA_DATA = emBrasilia('2026-12-04T19:00:00');

test.describe('Convite', () => {
  test('abre durante a Contagem Regressiva, dizendo para quem é, o prazo e que é surpresa', async ({
    page,
  }) => {
    await abrirEm(page, ANTES_DA_DATA, '/convite');

    await expect(page.getByRole('heading', { name: 'Escreva para a Dhu' })).toBeVisible();
    await expect(page.getByRole('main')).toContainText('aniversário da Dhu');
    await expect(page.getByRole('main')).toContainText('até 20/12');
    await expect(page.getByRole('main')).toContainText('surpresa');
    await expect(page.getByRole('timer')).toHaveCount(0);
  });

  test.describe('envio', () => {
    let supabase: SupabaseSimulado;

    test.beforeEach(async ({ page }) => {
      supabase = await simularSupabase(page);
      await page.goto('/convite');
    });

    test('sem nome e sem texto, nada é enviado e os dois campos são cobrados', async ({ page }) => {
      await enviar(page);

      await expect(page.getByLabel('Seu nome')).toHaveAccessibleDescription('Escreva o seu nome.');
      await expect(page.getByLabel('Seu depoimento')).toHaveAccessibleDescription(
        /Escreva o seu depoimento\./,
      );
      await expect(page.getByLabel('Seu nome')).toBeFocused();
      expect(supabase.pedidos).toHaveLength(0);
    });

    test('só espaços não contam como preenchido', async ({ page }) => {
      await page.getByLabel('Seu nome').fill('Tia Lúcia');
      await page.getByLabel('Seu depoimento').fill('   \n  ');

      await enviar(page);

      await expect(page.getByLabel('Seu depoimento')).toBeFocused();
      await expect(page.getByLabel('Seu depoimento')).toHaveAttribute('aria-invalid', 'true');
      expect(supabase.pedidos).toHaveLength(0);
    });

    test('a contagem mostra quantos caracteres já foram, e o texto para no limite', async ({
      page,
    }) => {
      const texto = page.getByLabel('Seu depoimento');
      await expect(page.getByText('0 / 800')).toBeVisible();

      await texto.fill('Parabéns!');
      await expect(page.getByText('9 / 800')).toBeVisible();

      await texto.fill('a'.repeat(799));
      await texto.press('End');
      await texto.pressSequentially('bcd');
      await expect(texto).toHaveValue(`${'a'.repeat(799)}b`);
      await expect(page.getByText('800 / 800')).toBeVisible();
    });

    test('um Depoimento sem foto é salvo e confirmado, sem login', async ({ page }) => {
      await preencher(page, '  Tia Lúcia  ', 'Parabéns, minha menina!');

      await enviar(page);

      await expect(page.getByRole('status')).toContainText('Depoimento salvo!');
      expect(supabase.pedidos).toHaveLength(1);
      expect(supabase.depoimentos()[0]).toEqual({
        id: expect.stringMatching(/^[0-9a-f-]{36}$/),
        nome: 'Tia Lúcia',
        texto: 'Parabéns, minha menina!',
        caminho_da_foto: null,
      });
      expect(supabase.pedidos[0].method()).toBe('POST');
      expect(await supabase.pedidos[0].headerValue('apikey')).toBe(CHAVE_SIMULADA);
      // A chave publishable não é um JWT: não pode ir como Bearer.
      expect(await supabase.pedidos[0].headerValue('authorization')).toBeNull();
    });

    test('a confirmação e o erro aparecem dentro da tela, sem precisar rolar', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 600 });
      await preencher(page, 'Bia', 'Te amo!');
      await page.getByLabel('Sua foto').setInputFiles(await fotoDe(page, 400, 400));

      supabase.responderCom(500);
      await enviar(page);
      await expect(page.getByText('Não consegui enviar agora')).toBeInViewport({ ratio: 1 });

      supabase.responderCom(201);
      await page.getByRole('button', { name: 'Tentar de novo' }).click();
      await expect(page.getByText('Depoimento salvo!')).toBeInViewport({ ratio: 1 });
      await expect(page.getByText('não precisa enviar de novo')).toBeInViewport({ ratio: 1 });
    });

    test('depois de salvo, não dá para enviar de novo', async ({ page }) => {
      await preencher(page, 'Tia Lúcia', 'Parabéns!');

      await enviar(page);

      await expect(page.getByRole('button', { name: 'Enviado' })).toBeDisabled();
      await expect(page.getByLabel('Seu depoimento')).toBeDisabled();
    });

    test('nunca mostra os Depoimentos dos outros, nem pede para ler', async ({ page }) => {
      await preencher(page, 'Tia Lúcia', 'Parabéns!');
      await enviar(page);
      await expect(page.getByRole('status')).toContainText('Depoimento salvo!');

      await expect(page.getByText('Depoimento de outra pessoa')).toHaveCount(0);
      await expect(page.getByText('Outra pessoa')).toHaveCount(0);
      expect(supabase.pedidos.map((p) => p.method())).toEqual(['POST']);
    });
    test('a foto é reduzida no aparelho para 800 px de JPEG antes de subir', async ({ page }) => {
      await preencher(page, 'Bia', 'Te amo, amiga!');
      await page.getByLabel('Sua foto').setInputFiles(await fotoDe(page, 2400, 1800));

      await enviar(page);

      await expect(page.getByRole('status')).toContainText('Depoimento salvo!');
      const [foto, depoimento] = supabase.pedidos;
      const { id, caminho_da_foto } = supabase.depoimentos()[0];
      expect(caminho_da_foto).toBe(`${id}.jpg`);
      expect(new URL(foto.url()).pathname).toBe(
        `/storage/v1/object/fotos-dos-depoimentos/${caminho_da_foto}`,
      );
      expect(await foto.headerValue('content-type')).toBe('image/jpeg');
      expect(medidasDoJpeg(foto.postDataBuffer()!)).toEqual({ largura: 800, altura: 600 });
      expect(depoimento.method()).toBe('POST');
      expect(supabase.pedidos).toHaveLength(2);
    });

    test('uma foto pequena em pé não é ampliada', async ({ page }) => {
      await preencher(page, 'Bia', 'Te amo!');
      await page.getByLabel('Sua foto').setInputFiles(await fotoDe(page, 300, 500));

      await enviar(page);

      await expect(page.getByRole('status')).toContainText('Depoimento salvo!');
      expect(medidasDoJpeg(supabase.pedidos[0].postDataBuffer()!)).toEqual({
        largura: 300,
        altura: 500,
      });
    });

    test('dá para ver a foto escolhida e desistir dela', async ({ page }) => {
      await preencher(page, 'Bia', 'Te amo!');
      await page.getByLabel('Sua foto').setInputFiles(await fotoDe(page, 400, 400));
      await expect(page.getByRole('img', { name: 'Foto escolhida' })).toBeVisible();

      await page.getByRole('button', { name: 'Tirar a foto' }).click();
      await expect(page.getByRole('img', { name: 'Foto escolhida' })).toHaveCount(0);
      await enviar(page);

      await expect(page.getByRole('status')).toContainText('Depoimento salvo!');
      expect(supabase.depoimentos()[0]['caminho_da_foto']).toBeNull();
      expect(supabase.pedidos).toHaveLength(1);
    });

    test('um arquivo que não abre como foto é avisado, e nada é enviado', async ({ page }) => {
      await preencher(page, 'Bia', 'Te amo!');
      await page.getByLabel('Sua foto').setInputFiles({
        name: 'estragada.jpg',
        mimeType: 'image/jpeg',
        buffer: Buffer.from('isto não é uma imagem'),
      });

      await enviar(page);

      await expect(page.getByRole('alert')).toContainText('Não consegui abrir essa foto');
      await expect(page.getByLabel('Seu depoimento')).toHaveValue('Te amo!');
      expect(supabase.pedidos).toHaveLength(0);
    });
    test('enquanto envia, avisa e não deixa enviar duas vezes', async ({ page }) => {
      const liberar = supabase.segurar();
      await preencher(page, 'Bia', 'Te amo!');

      await enviar(page);

      await expect(page.getByRole('button', { name: 'Enviando…' })).toBeDisabled();
      liberar();
      await expect(page.getByRole('status')).toContainText('Depoimento salvo!');
      expect(supabase.pedidos).toHaveLength(1);
    });

    test('se o envio falha, avisa com carinho e guarda o que foi escrito', async ({ page }) => {
      supabase.responderCom(500);
      await preencher(page, 'Bia', 'Te amo!');

      await enviar(page);

      await expect(page.getByRole('alert')).toContainText('Não consegui enviar agora');
      await expect(page.getByLabel('Seu depoimento')).toHaveValue('Te amo!');
      await expect(page.getByRole('status')).not.toContainText('Depoimento salvo!');
    });

    test('tentar de novo salva o mesmo Depoimento, sem criar outro', async ({ page }) => {
      supabase.responderCom(500);
      await preencher(page, 'Bia', 'Te amo!');
      await enviar(page);
      await expect(page.getByRole('alert')).toContainText('Não consegui enviar agora');

      supabase.responderCom(201);
      await page.getByRole('button', { name: 'Tentar de novo' }).click();

      await expect(page.getByRole('status')).toContainText('Depoimento salvo!');
      await expect(page.getByRole('alert')).not.toContainText('Não consegui');
      const [primeira, segunda] = supabase.depoimentos();
      expect(segunda['id']).toBe(primeira['id']);
    });

    test('se já tinha sido salvo e só a resposta se perdeu, confirma', async ({ page }) => {
      supabase.responderCom(409);
      await preencher(page, 'Bia', 'Te amo!');

      await enviar(page);

      await expect(page.getByRole('status')).toContainText('Depoimento salvo!');
    });

    test('sem internet, também avisa e deixa tentar de novo', async ({ page }) => {
      supabase.derrubar();
      await preencher(page, 'Bia', 'Te amo!');

      await enviar(page);

      await expect(page.getByRole('alert')).toContainText('Não consegui enviar agora');
      await expect(page.getByRole('button', { name: 'Tentar de novo' })).toBeEnabled();
    });

    test('se a foto já tinha subido numa tentativa anterior, o Depoimento é salvo', async ({
      page,
    }) => {
      supabase.fotoJaExiste();
      await preencher(page, 'Bia', 'Te amo!');
      await page.getByLabel('Sua foto').setInputFiles(await fotoDe(page, 400, 400));

      await enviar(page);

      await expect(page.getByRole('status')).toContainText('Depoimento salvo!');
      expect(supabase.depoimentos()).toHaveLength(1);
    });

    test('se a foto não sobe, o Depoimento não é salvo sem ela', async ({ page }) => {
      supabase.responderCom(500);
      await preencher(page, 'Bia', 'Te amo!');
      await page.getByLabel('Sua foto').setInputFiles(await fotoDe(page, 400, 400));

      await enviar(page);

      await expect(page.getByRole('alert')).toContainText('Não consegui enviar agora');
      expect(supabase.depoimentos()).toHaveLength(0);
    });
  });
});

async function preencher(page: Page, nome: string, texto: string): Promise<void> {
  await page.getByLabel('Seu nome').fill(nome);
  await page.getByLabel('Seu depoimento').fill(texto);
}

async function enviar(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Enviar' }).click();
}
