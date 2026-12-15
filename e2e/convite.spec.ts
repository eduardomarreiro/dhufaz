import { Page, expect, test } from '@playwright/test';
import { abrirEm, emBrasilia, exemplo } from './apoio';
import { fotoDe, medidasDoJpeg } from './fotos';
import { CHAVE_SIMULADA, SupabaseSimulado, simularSupabase } from './supabase-simulado';

const ANTES_DA_DATA = emBrasilia('2026-12-04T19:00:00');
const {
  apresentacao,
  botao,
  confirmacao,
  falhaNoEnvio,
  faltaNome,
  faltaTexto,
  fotoIlegivel,
  rotulos,
} = exemplo.convite;

/** O texto como expressão regular: acha o trecho em qualquer lugar, sem tratar `.` como curinga. */
function trecho(texto: string): RegExp {
  return new RegExp(texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
}

test.describe('Convite', () => {
  test('abre durante a Contagem Regressiva, dizendo para quem é, o prazo e que é surpresa', async ({
    page,
  }) => {
    await abrirEm(page, ANTES_DA_DATA, '/convite');

    await expect(page.getByRole('heading', { name: exemplo.convite.titulo })).toBeVisible();
    await expect(page.getByRole('main')).toContainText(apresentacao[0]);
    await expect(page.getByRole('main')).toContainText(apresentacao[1]);
    await expect(page.getByRole('main')).toContainText(apresentacao[2]);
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

      await expect(page.getByLabel(rotulos.nome)).toHaveAccessibleDescription(faltaNome);
      await expect(page.getByLabel(rotulos.texto)).toHaveAccessibleDescription(trecho(faltaTexto));
      await expect(page.getByLabel(rotulos.nome)).toBeFocused();
      expect(supabase.pedidos).toHaveLength(0);
    });

    test('só espaços não contam como preenchido', async ({ page }) => {
      await page.getByLabel(rotulos.nome).fill('Tia Lúcia');
      await page.getByLabel(rotulos.texto).fill('   \n  ');

      await enviar(page);

      await expect(page.getByLabel(rotulos.texto)).toBeFocused();
      await expect(page.getByLabel(rotulos.texto)).toHaveAttribute('aria-invalid', 'true');
      expect(supabase.pedidos).toHaveLength(0);
    });

    test('a contagem mostra quantos caracteres já foram, e o texto para no limite', async ({
      page,
    }) => {
      const texto = page.getByLabel(rotulos.texto);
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

      await expect(page.getByRole('status')).toContainText(confirmacao.titulo);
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
      await page.getByLabel(rotulos.foto).setInputFiles(await fotoDe(page, 400, 400));

      supabase.responderCom(500);
      await enviar(page);
      await expect(page.getByText(falhaNoEnvio)).toBeInViewport({ ratio: 1 });

      supabase.responderCom(201);
      await page.getByRole('button', { name: botao.tentarDeNovo }).click();
      await expect(page.getByText(confirmacao.titulo)).toBeInViewport({ ratio: 1 });
      await expect(page.getByText(confirmacao.texto)).toBeInViewport({ ratio: 1 });
    });

    test('depois de salvo, não dá para enviar de novo', async ({ page }) => {
      await preencher(page, 'Tia Lúcia', 'Parabéns!');

      await enviar(page);

      await expect(page.getByRole('button', { name: botao.enviado })).toBeDisabled();
      await expect(page.getByLabel(rotulos.texto)).toBeDisabled();
    });

    test('nunca mostra os Depoimentos dos outros, nem pede para ler', async ({ page }) => {
      await preencher(page, 'Tia Lúcia', 'Parabéns!');
      await enviar(page);
      await expect(page.getByRole('status')).toContainText(confirmacao.titulo);

      await expect(page.getByText('Depoimento de outra pessoa')).toHaveCount(0);
      await expect(page.getByText('Outra pessoa')).toHaveCount(0);
      expect(supabase.pedidos.map((p) => p.method())).toEqual(['POST']);
    });
    test('a foto é reduzida no aparelho para 800 px de JPEG antes de subir', async ({ page }) => {
      await preencher(page, 'Bia', 'Te amo, amiga!');
      await page.getByLabel(rotulos.foto).setInputFiles(await fotoDe(page, 2400, 1800));

      await enviar(page);

      await expect(page.getByRole('status')).toContainText(confirmacao.titulo);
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
      await page.getByLabel(rotulos.foto).setInputFiles(await fotoDe(page, 300, 500));

      await enviar(page);

      await expect(page.getByRole('status')).toContainText(confirmacao.titulo);
      expect(medidasDoJpeg(supabase.pedidos[0].postDataBuffer()!)).toEqual({
        largura: 300,
        altura: 500,
      });
    });

    test('dá para ver a foto escolhida e desistir dela', async ({ page }) => {
      await preencher(page, 'Bia', 'Te amo!');
      await page.getByLabel(rotulos.foto).setInputFiles(await fotoDe(page, 400, 400));
      await expect(page.getByRole('img', { name: 'Foto escolhida' })).toBeVisible();

      await page.getByRole('button', { name: rotulos.tirarFoto }).click();
      await expect(page.getByRole('img', { name: 'Foto escolhida' })).toHaveCount(0);
      await enviar(page);

      await expect(page.getByRole('status')).toContainText(confirmacao.titulo);
      expect(supabase.depoimentos()[0]['caminho_da_foto']).toBeNull();
      expect(supabase.pedidos).toHaveLength(1);
    });

    test('um arquivo que não abre como foto é avisado, e nada é enviado', async ({ page }) => {
      await preencher(page, 'Bia', 'Te amo!');
      await page.getByLabel(rotulos.foto).setInputFiles({
        name: 'estragada.jpg',
        mimeType: 'image/jpeg',
        buffer: Buffer.from('isto não é uma imagem'),
      });

      await enviar(page);

      await expect(page.getByRole('alert')).toContainText(fotoIlegivel);
      await expect(page.getByLabel(rotulos.texto)).toHaveValue('Te amo!');
      expect(supabase.pedidos).toHaveLength(0);
    });
    test('enquanto envia, avisa e não deixa enviar duas vezes', async ({ page }) => {
      const liberar = supabase.segurar();
      await preencher(page, 'Bia', 'Te amo!');

      await enviar(page);

      await expect(page.getByRole('button', { name: botao.enviando })).toBeDisabled();
      liberar();
      await expect(page.getByRole('status')).toContainText(confirmacao.titulo);
      expect(supabase.pedidos).toHaveLength(1);
    });

    test('se o envio falha, avisa com carinho e guarda o que foi escrito', async ({ page }) => {
      supabase.responderCom(500);
      await preencher(page, 'Bia', 'Te amo!');

      await enviar(page);

      await expect(page.getByRole('alert')).toContainText(falhaNoEnvio);
      await expect(page.getByLabel(rotulos.texto)).toHaveValue('Te amo!');
      await expect(page.getByRole('status')).not.toContainText(confirmacao.titulo);
    });

    test('tentar de novo salva o mesmo Depoimento, sem criar outro', async ({ page }) => {
      supabase.responderCom(500);
      await preencher(page, 'Bia', 'Te amo!');
      await enviar(page);
      await expect(page.getByRole('alert')).toContainText(falhaNoEnvio);

      supabase.responderCom(201);
      await page.getByRole('button', { name: botao.tentarDeNovo }).click();

      await expect(page.getByRole('status')).toContainText(confirmacao.titulo);
      await expect(page.getByRole('alert')).not.toContainText('Não consegui');
      const [primeira, segunda] = supabase.depoimentos();
      expect(segunda['id']).toBe(primeira['id']);
    });

    test('se já tinha sido salvo e só a resposta se perdeu, confirma', async ({ page }) => {
      supabase.responderCom(409);
      await preencher(page, 'Bia', 'Te amo!');

      await enviar(page);

      await expect(page.getByRole('status')).toContainText(confirmacao.titulo);
    });

    test('sem internet, também avisa e deixa tentar de novo', async ({ page }) => {
      supabase.derrubar();
      await preencher(page, 'Bia', 'Te amo!');

      await enviar(page);

      await expect(page.getByRole('alert')).toContainText(falhaNoEnvio);
      await expect(page.getByRole('button', { name: botao.tentarDeNovo })).toBeEnabled();
    });

    test('se a foto já tinha subido numa tentativa anterior, o Depoimento é salvo', async ({
      page,
    }) => {
      supabase.fotoJaExiste();
      await preencher(page, 'Bia', 'Te amo!');
      await page.getByLabel(rotulos.foto).setInputFiles(await fotoDe(page, 400, 400));

      await enviar(page);

      await expect(page.getByRole('status')).toContainText(confirmacao.titulo);
      expect(supabase.depoimentos()).toHaveLength(1);
    });

    test('se a foto não sobe, o Depoimento não é salvo sem ela', async ({ page }) => {
      supabase.responderCom(500);
      await preencher(page, 'Bia', 'Te amo!');
      await page.getByLabel(rotulos.foto).setInputFiles(await fotoDe(page, 400, 400));

      await enviar(page);

      await expect(page.getByRole('alert')).toContainText(falhaNoEnvio);
      expect(supabase.depoimentos()).toHaveLength(0);
    });
  });
});

async function preencher(page: Page, nome: string, texto: string): Promise<void> {
  await page.getByLabel(rotulos.nome).fill(nome);
  await page.getByLabel(rotulos.texto).fill(texto);
}

async function enviar(page: Page): Promise<void> {
  await page.getByRole('button', { name: botao.enviar }).click();
}
