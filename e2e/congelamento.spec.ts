import { spawn } from 'node:child_process';
import { mkdtemp, readFile, readdir, rm, writeFile, mkdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';

const COMANDO = resolve('scripts/congelar.mjs');
const CHAVE_PRIVADA = 'sb_secret_chave-de-teste';
const ARQUIVO_GERADO = 'src/app/conteudo/depoimentos-congelados.ts';
const PASTA_DAS_FOTOS = 'public/depoimentos';

const ANA = '11111111-1111-4111-8111-111111111111';
const BETO = '22222222-2222-4222-8222-222222222222';
const CAIO = '33333333-3333-4333-8333-333333333333';

/** Bytes que fazem o papel de um JPEG: o comando só copia, não abre a imagem. */
const FOTO_DA_ANA = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 0xff, 0xd9]);

interface LinhaDaTabela {
  id: string;
  nome: string;
  texto: string;
  caminho_da_foto: string | null;
  visivel: boolean;
  criado_em: string;
}

const TABELA: LinhaDaTabela[] = [
  {
    id: BETO,
    nome: 'Beto',
    texto: 'Sem foto, mas com "aspas" e\numa quebra de linha.',
    caminho_da_foto: null,
    visivel: true,
    criado_em: '2026-12-10T12:00:00Z',
  },
  {
    id: ANA,
    nome: 'Ana',
    texto: 'Feliz aniversário, Dhu!',
    caminho_da_foto: `${ANA}.jpg`,
    visivel: true,
    criado_em: '2026-12-05T12:00:00Z',
  },
  {
    id: CAIO,
    nome: 'Caio',
    texto: 'Depoimento de teste, escondido.',
    caminho_da_foto: `${CAIO}.jpg`,
    visivel: false,
    criado_em: '2026-12-06T12:00:00Z',
  },
];

test.describe('Congelamento', () => {
  let raiz: string;

  test.beforeEach(async () => {
    raiz = await mkdtemp(join(tmpdir(), 'congelamento-'));
  });

  test.afterEach(async () => {
    await rm(raiz, { recursive: true, force: true });
  });

  test('traz só os Depoimentos visíveis, na ordem em que chegaram, com as fotos', async () => {
    const { codigo, saida, pedidos } = await congelar(raiz, TABELA);

    expect(codigo, saida).toBe(0);
    expect(await depoimentosGerados(raiz)).toEqual([
      { id: ANA, nome: 'Ana', texto: 'Feliz aniversário, Dhu!', foto: `/depoimentos/${ANA}.jpg` },
      { id: BETO, nome: 'Beto', texto: 'Sem foto, mas com "aspas" e\numa quebra de linha.' },
    ]);
    expect(await readdir(join(raiz, PASTA_DAS_FOTOS))).toEqual([`${ANA}.jpg`]);
    expect(await readFile(join(raiz, PASTA_DAS_FOTOS, `${ANA}.jpg`))).toEqual(FOTO_DA_ANA);
    // A foto do Depoimento escondido nem é pedida.
    expect(pedidos.some((pedido) => pedido.includes(CAIO))).toBe(false);
    expect(saida).toContain('2 Depoimentos congelados');
  });

  test('o conteúdo gerado avisa que não é para editar à mão', async () => {
    await congelar(raiz, TABELA);

    const gerado = await readFile(join(raiz, ARQUIVO_GERADO), 'utf8');
    expect(gerado).toMatch(/não edite/i);
    expect(gerado).toContain('npm run congelar');
  });

  test('rodar de novo substitui o resultado anterior, sem duplicar', async () => {
    await congelar(raiz, TABELA);
    const primeiro = await readFile(join(raiz, ARQUIVO_GERADO), 'utf8');

    // A Ana foi escondida depois do primeiro Congelamento.
    const depois = TABELA.map((linha) => (linha.id === ANA ? { ...linha, visivel: false } : linha));
    await congelar(raiz, TABELA);
    expect(await readFile(join(raiz, ARQUIVO_GERADO), 'utf8')).toBe(primeiro);

    const { codigo } = await congelar(raiz, depois);
    expect(codigo).toBe(0);
    expect(await depoimentosGerados(raiz)).toEqual([
      { id: BETO, nome: 'Beto', texto: 'Sem foto, mas com "aspas" e\numa quebra de linha.' },
    ]);
    expect(await readdir(join(raiz, PASTA_DAS_FOTOS))).toEqual([]);
  });

  test('se o Supabase falhar, não mexe no que já estava congelado', async () => {
    await congelar(raiz, TABELA);
    const antes = await readFile(join(raiz, ARQUIVO_GERADO), 'utf8');

    const { codigo } = await congelar(raiz, TABELA, { fotoFalha: true });

    expect(codigo).not.toBe(0);
    expect(await readFile(join(raiz, ARQUIVO_GERADO), 'utf8')).toBe(antes);
    expect(await readdir(join(raiz, PASTA_DAS_FOTOS))).toEqual([`${ANA}.jpg`]);
  });

  test('recusa a chave pública, que não lê nada e congelaria uma agenda vazia', async () => {
    const { codigo, saida, pedidos } = await congelar(raiz, TABELA, {
      chave: 'sb_publishable_chave-de-teste',
    });

    expect(codigo).not.toBe(0);
    expect(saida).toContain('SUPABASE_CHAVE_PRIVADA');
    expect(pedidos).toEqual([]);
  });

  test('a chave privada vai só no pedido, nunca no conteúdo gerado', async () => {
    const { cabecalhos } = await congelar(raiz, TABELA);

    expect(cabecalhos.every((c) => c['apikey'] === CHAVE_PRIVADA)).toBe(true);
    const gerado = await readFile(join(raiz, ARQUIVO_GERADO), 'utf8');
    expect(gerado).not.toContain(CHAVE_PRIVADA);
  });
});

/** Lê o conteúdo gerado do jeito que o site lê: importando o módulo. */
async function depoimentosGerados(raiz: string): Promise<unknown> {
  const arquivo = join(raiz, ARQUIVO_GERADO);
  // Uma cópia com nome novo a cada leitura, para o Node não devolver o módulo em cache.
  const copia = join(raiz, `leitura-${Date.now()}-${Math.random()}.ts`);
  await writeFile(copia, await readFile(arquivo));
  const { depoimentosCongelados } = await import(pathToFileURL(copia).href);
  return depoimentosCongelados;
}

interface Opcoes {
  chave?: string;
  /** O Storage responde 500 ao pedir a foto. */
  fotoFalha?: boolean;
}

/** Roda o comando do Autor numa pasta isolada, contra um Supabase falso. */
async function congelar(raiz: string, tabela: LinhaDaTabela[], opcoes: Opcoes = {}) {
  const pedidos: string[] = [];
  const cabecalhos: Record<string, string | string[] | undefined>[] = [];
  const servidor = createServer((pedido, resposta) => {
    const endereco = new URL(pedido.url!, 'http://localhost');
    pedidos.push(endereco.pathname + endereco.search);
    cabecalhos.push(pedido.headers);
    if (pedido.headers['apikey'] !== CHAVE_PRIVADA) {
      resposta.writeHead(401).end();
      return;
    }
    if (endereco.pathname === '/rest/v1/depoimentos') {
      // Como o PostgREST: filtra e ordena conforme o pedido.
      let linhas = [...tabela];
      if (endereco.searchParams.get('visivel') === 'eq.true') {
        linhas = linhas.filter((linha) => linha.visivel);
      }
      if (endereco.searchParams.get('order')?.startsWith('criado_em.asc')) {
        linhas.sort((a, b) => a.criado_em.localeCompare(b.criado_em));
      }
      resposta.writeHead(200, { 'content-type': 'application/json' });
      resposta.end(JSON.stringify(linhas));
      return;
    }
    if (endereco.pathname === `/storage/v1/object/fotos-dos-depoimentos/${ANA}.jpg`) {
      if (opcoes.fotoFalha) {
        resposta.writeHead(500).end();
        return;
      }
      resposta.writeHead(200, { 'content-type': 'image/jpeg' });
      resposta.end(FOTO_DA_ANA);
      return;
    }
    resposta.writeHead(404).end();
  });
  await new Promise<void>((pronto) => servidor.listen(0, '127.0.0.1', pronto));
  const { port } = servidor.address() as AddressInfo;
  await mkdir(raiz, { recursive: true });
  try {
    const resultado = await rodar(raiz, {
      SUPABASE_URL: `http://127.0.0.1:${port}`,
      SUPABASE_CHAVE_PRIVADA: opcoes.chave ?? CHAVE_PRIVADA,
    });
    return { ...resultado, pedidos, cabecalhos };
  } finally {
    servidor.close();
  }
}

function rodar(
  raiz: string,
  variaveis: Record<string, string>,
): Promise<{ saida: string; codigo: number | null }> {
  const comando = spawn(process.execPath, [COMANDO], {
    cwd: raiz,
    env: { ...process.env, ...variaveis },
  });
  let saida = '';
  comando.stdout.on('data', (parte) => (saida += parte));
  comando.stderr.on('data', (parte) => (saida += parte));
  return new Promise((pronto) => comando.on('close', (codigo) => pronto({ saida, codigo })));
}
