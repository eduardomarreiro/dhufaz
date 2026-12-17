import { expect, test } from '@playwright/test';
import type { RelatorioAcessos } from '../src/app/painel/painel.modelos';
import { abrirEm, emBrasilia } from './apoio';

const CHAVE_TESTE = 'segredo-painel-teste';
const CHAVE_VISITANTE = 'dhufaz.visitante';
const CHAVE_IGNORAR_ACESSO = 'dhufaz.ignorar_acesso';

function criarRelatorioMock(apelidoDhu: string | null = 'Dhu'): RelatorioAcessos {
  return {
    geradoEm: '2026-12-27T18:00:00.000Z',
    periodo: 'tudo',
    incluirPrevias: false,
    incluirIgnorados: false,
    resumo: {
      totalAcessos: 3,
      pessoasUnicas: 2,
      regioesUnicas: 2,
      ultimoAcessoEm: '2026-12-27T17:00:00.000Z',
    },
    porRegiao: [
      {
        chave: 'BR|SP|São Paulo',
        pais: 'BR',
        regiao: 'SP',
        cidade: 'São Paulo',
        rotulo: 'São Paulo, SP · BR',
        acessos: 2,
        pessoasUnicas: 2,
        ultimoAcessoEm: '2026-12-27T17:00:00.000Z',
        visitantes: [
          {
            visitanteId: 'v-dhu',
            nome: apelidoDhu ?? 'Visitante v-dhu',
            apelido: apelidoDhu,
            ignorado: false,
            acessos: 1,
            ultimoAcessoEm: '2026-12-27T17:00:00.000Z',
          },
          {
            visitanteId: 'v-amigo',
            nome: 'Visitante v-amig',
            apelido: null,
            ignorado: false,
            acessos: 1,
            ultimoAcessoEm: '2026-12-27T16:00:00.000Z',
          },
        ],
      },
      {
        chave: 'BR|RJ|Rio de Janeiro',
        pais: 'BR',
        regiao: 'RJ',
        cidade: 'Rio de Janeiro',
        rotulo: 'Rio de Janeiro, RJ · BR',
        acessos: 1,
        pessoasUnicas: 1,
        ultimoAcessoEm: '2026-12-27T15:00:00.000Z',
        visitantes: [
          {
            visitanteId: 'v-dhu',
            nome: apelidoDhu ?? 'Visitante v-dhu',
            apelido: apelidoDhu,
            ignorado: false,
            acessos: 1,
            ultimoAcessoEm: '2026-12-27T15:00:00.000Z',
          },
        ],
      },
    ],
    porVisitante: [
      {
        visitanteId: 'v-dhu',
        nome: apelidoDhu ?? 'Visitante v-dhu',
        apelido: apelidoDhu,
        ignorado: false,
        acessos: 2,
        primeiroAcessoEm: '2026-12-27T15:00:00.000Z',
        ultimoAcessoEm: '2026-12-27T17:00:00.000Z',
        dispositivos: ['iPhone · Safari'],
        regioes: [
          { chave: 'BR|SP|São Paulo', rotulo: 'São Paulo, SP · BR', acessos: 1 },
          { chave: 'BR|RJ|Rio de Janeiro', rotulo: 'Rio de Janeiro, RJ · BR', acessos: 1 },
        ],
      },
      {
        visitanteId: 'v-amigo',
        nome: 'Visitante v-amig',
        apelido: null,
        ignorado: false,
        acessos: 1,
        primeiroAcessoEm: '2026-12-27T16:00:00.000Z',
        ultimoAcessoEm: '2026-12-27T16:00:00.000Z',
        dispositivos: ['Android · Chrome'],
        regioes: [{ chave: 'BR|SP|São Paulo', rotulo: 'São Paulo, SP · BR', acessos: 1 }],
      },
    ],
    acessos: [
      {
        id: 'a-1',
        acessadoEm: '2026-12-27T17:00:00.000Z',
        visitanteId: 'v-dhu',
        nomeVisitante: apelidoDhu ?? 'Visitante v-dhu',
        apelido: apelidoDhu,
        ignorado: false,
        chaveRegiao: 'BR|SP|São Paulo',
        rotuloRegiao: 'São Paulo, SP · BR',
        pais: 'BR',
        regiao: 'SP',
        cidade: 'São Paulo',
        fuso: 'America/Sao_Paulo',
        caminho: '/',
        tela: 'perfil',
        previa: false,
        dispositivo: 'iPhone · Safari',
        origem: 'instagram.com',
      },
      {
        id: 'a-2',
        acessadoEm: '2026-12-27T16:00:00.000Z',
        visitanteId: 'v-amigo',
        nomeVisitante: 'Visitante v-amig',
        apelido: null,
        ignorado: false,
        chaveRegiao: 'BR|SP|São Paulo',
        rotuloRegiao: 'São Paulo, SP · BR',
        pais: 'BR',
        regiao: 'SP',
        cidade: 'São Paulo',
        fuso: 'America/Sao_Paulo',
        caminho: '/',
        tela: 'perfil',
        previa: false,
        dispositivo: 'Android · Chrome',
        origem: null,
      },
      {
        id: 'a-3',
        acessadoEm: '2026-12-27T15:00:00.000Z',
        visitanteId: 'v-dhu',
        nomeVisitante: apelidoDhu ?? 'Visitante v-dhu',
        apelido: apelidoDhu,
        ignorado: false,
        chaveRegiao: 'BR|RJ|Rio de Janeiro',
        rotuloRegiao: 'Rio de Janeiro, RJ · BR',
        pais: 'BR',
        regiao: 'RJ',
        cidade: 'Rio de Janeiro',
        fuso: 'America/Sao_Paulo',
        caminho: '/',
        tela: 'contagem-regressiva',
        previa: false,
        dispositivo: 'iPhone · Safari',
        origem: null,
      },
    ],
  };
}

test.describe('Rastreamento silencioso na raiz', () => {
  test('envia um POST /api/acesso e reutiliza o visitanteId ao recarregar', async ({ page }) => {
    const enviados: Record<string, unknown>[] = [];
    await page.route('**/api/acesso', async (route) => {
      enviados.push(route.request().postDataJSON() as Record<string, unknown>);
      await route.fulfill({ status: 204 });
    });

    await abrirEm(page, emBrasilia('2026-12-27T10:00:00'));
    await expect.poll(() => enviados.length).toBe(1);
    expect(enviados[0]?.['tela']).toBe('perfil');
    expect(enviados[0]?.['previa']).toBe(false);
    expect(typeof enviados[0]?.['visitanteId']).toBe('string');

    const idSalvo = await page.evaluate((k) => localStorage.getItem(k), CHAVE_VISITANTE);
    expect(idSalvo).toBe(enviados[0]?.['visitanteId']);

    await page.reload();
    await expect.poll(() => enviados.length).toBe(2);
    expect(enviados[1]?.['visitanteId']).toBe(idSalvo);
  });

  test('não envia POST /api/acesso quando o aparelho está ignorado', async ({ page }) => {
    let chamadas = 0;
    await page.route('**/api/acesso', async (route) => {
      chamadas += 1;
      await route.fulfill({ status: 204 });
    });
    await page.addInitScript((k) => localStorage.setItem(k, 'sim'), CHAVE_IGNORAR_ACESSO);

    await abrirEm(page, emBrasilia('2026-12-27T10:00:00'));
    await page.waitForTimeout(300);
    expect(chamadas).toBe(0);
  });

  test('engole falhas de /api/acesso sem quebrar a página', async ({ page }) => {
    const erros: string[] = [];
    page.on('pageerror', (e) => erros.push(e.message));
    await page.route('**/api/acesso', async (route) => {
      await route.fulfill({ status: 500, body: 'erro' });
    });

    await abrirEm(page, emBrasilia('2026-12-27T10:00:00'));
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(erros).toEqual([]);
  });
});

test.describe('Painel privado (/painel)', () => {
  test('sem ?chave redireciona silenciosamente para /', async ({ page }) => {
    await page.route('**/api/acesso', (route) => route.fulfill({ status: 204 }));
    await abrirEm(page, emBrasilia('2026-12-27T10:00:00'), '/painel');

    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('heading', { name: 'Painel de acessos' })).toHaveCount(0);
  });

  test('com chave inválida redireciona para / e não salva sessão', async ({ page }) => {
    await page.route('**/api/acesso', (route) => route.fulfill({ status: 204 }));
    await page.route('**/api/relatorio**', (route) =>
      route.fulfill({ status: 401, contentType: 'application/json', body: '{"erro":"negado"}' }),
    );

    await abrirEm(page, emBrasilia('2026-12-27T10:00:00'), '/painel?chave=errada');

    await expect(page).toHaveURL(/\/$/);
    const salvo = await page.evaluate(() => sessionStorage.getItem('dhufaz.painel.chave'));
    expect(salvo).toBeNull();
  });

  test('com chave válida limpa a URL, carrega grupos, filtra, renomeia e mantém sessão', async ({
    page,
  }) => {
    let apelidoAtual: string | null = 'Dhu';
    let autorizacaoRecebida: string | undefined;
    let patchRecebido: Record<string, unknown> | null = null;
    const urlsApi: string[] = [];

    await page.route('**/api/acesso', (route) => route.fulfill({ status: 204 }));
    await page.route('**/api/relatorio**', async (route) => {
      const req = route.request();
      urlsApi.push(req.url());
      autorizacaoRecebida = req.headers()['authorization'];

      if (req.method() === 'PATCH') {
        patchRecebido = req.postDataJSON() as Record<string, unknown>;
        apelidoAtual = (patchRecebido['apelido'] as string | null) ?? null;
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            visitante_id: 'v-dhu',
            apelido: apelidoAtual,
            ignorado: false,
            atualizado_em: '2026-12-27T18:01:00.000Z',
          }),
        });
        return;
      }

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(criarRelatorioMock(apelidoAtual)),
      });
    });

    await abrirEm(page, emBrasilia('2026-12-27T10:00:00'), `/painel?chave=${CHAVE_TESTE}`);

    await expect(page.getByRole('heading', { name: 'Painel de acessos' })).toBeVisible();
    await expect(page).toHaveURL(/\/painel$/);
    expect(autorizacaoRecebida).toBe(`Bearer ${CHAVE_TESTE}`);
    expect(urlsApi.every((u) => !u.includes('chave='))).toBe(true);

    // Horário convertido para Brasília (17:00 UTC -> 14:00 UTC-3).
    await expect(page.locator('.tabela-acessos')).toContainText('27/12/2026, 14:00:00');
    await expect(page.locator('.tabela-acessos')).toContainText('São Paulo, SP · BR');

    // Filtra por região e depois limpa o filtro.
    const secaoRegioes = page.locator('section[aria-labelledby="titulo-regioes"]');
    await secaoRegioes
      .getByRole('button', { name: /Rio de Janeiro, RJ · BR/ })
      .first()
      .click();
    await expect(page.locator('.tabela-acessos tbody tr')).toHaveCount(1);
    await page.getByRole('button', { name: 'Limpar filtro' }).click();
    await expect(page.locator('.tabela-acessos tbody tr')).toHaveCount(3);

    // Renomear visitante dispara PATCH e atualiza a exibição.
    const secaoVisitantes = page.locator('section[aria-labelledby="titulo-visitantes"]');
    await secaoVisitantes.getByRole('button', { name: 'Renomear' }).first().click();
    await secaoVisitantes.locator('input[name="apelido"]').fill('Dhu Oficial');
    await secaoVisitantes.getByRole('button', { name: 'Salvar' }).click();
    await expect
      .poll(() => patchRecebido)
      .toEqual({
        visitanteId: 'v-dhu',
        apelido: 'Dhu Oficial',
      });
    await expect(secaoVisitantes).toContainText('Dhu Oficial');

    // Ignorar este aparelho grava no localStorage.
    await page.getByRole('button', { name: 'Ignorar este aparelho' }).click();
    await expect(page.getByRole('button', { name: 'Voltar a contar este aparelho' })).toBeVisible();
    const ignorado = await page.evaluate((k) => localStorage.getItem(k), CHAVE_IGNORAR_ACESSO);
    expect(ignorado).toBe('sim');

    // Recarregar sem ?chave mantém sessão via sessionStorage.
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Painel de acessos' })).toBeVisible();

    // Sair limpa sessionStorage e redireciona para /.
    await page.getByRole('button', { name: 'Sair' }).click();
    await expect(page).toHaveURL(/\/$/);
    const salvoDepois = await page.evaluate(() => sessionStorage.getItem('dhufaz.painel.chave'));
    expect(salvoDepois).toBeNull();
  });
});
