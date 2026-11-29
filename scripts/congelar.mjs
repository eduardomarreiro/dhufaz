/**
 * O Congelamento: traz os Depoimentos visíveis do Supabase para dentro do site.
 *
 *   npm run congelar
 *
 * Lê `SUPABASE_URL` e `SUPABASE_CHAVE_PRIVADA` das variáveis de ambiente ou de um
 * `.env.local` (fora do git). Baixa as fotos para `public/depoimentos/` e gera
 * `src/app/conteudo/depoimentos-congelados.ts`. Rodar de novo substitui os dois.
 * Tudo é baixado antes de gravar: se algum pedido falhar, nada muda.
 */
import { existsSync } from 'node:fs';
import { mkdir, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { cabecalhosDaChave, ehChavePrivada } from './chaves-do-supabase.mjs';

const ARQUIVO_GERADO = join('src', 'app', 'conteudo', 'depoimentos-congelados.ts');
const PASTA_DAS_FOTOS = join('public', 'depoimentos');
const BALDE_DAS_FOTOS = 'fotos-dos-depoimentos';
const ESPERA_MS = 60_000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

if (existsSync('.env.local')) process.loadEnvFile('.env.local');

const url = (process.env.SUPABASE_URL ?? '').trim().replace(/\/+$/, '');
const chave = (process.env.SUPABASE_CHAVE_PRIVADA ?? '').trim();

if (!url || !ehChavePrivada(chave)) {
  console.error(
    'Defina SUPABASE_URL e SUPABASE_CHAVE_PRIVADA (a chave "secret", ou a "service_role") ' +
      'no .env.local. Só a chave privada lê os Depoimentos; nunca a ponha no git nem na Vercel.',
  );
  process.exit(1);
}

try {
  const linhas = await pedirJson(
    '/rest/v1/depoimentos?select=id,nome,texto,caminho_da_foto' +
      '&visivel=eq.true&order=criado_em.asc,id.asc',
  );

  const depoimentos = [];
  const fotos = new Map();
  for (const { id, nome, texto, caminho_da_foto } of linhas) {
    if (!UUID.test(id)) throw new Error(`Depoimento com id inesperado: ${id}`);
    const depoimento = { id, nome, texto };
    if (caminho_da_foto) {
      fotos.set(`${id}.jpg`, await pedirFoto(caminho_da_foto));
      depoimento.foto = `/depoimentos/${id}.jpg`;
    }
    depoimentos.push(depoimento);
  }

  // Tudo é escrito ao lado primeiro e só então trocado, para as fotos e o conteúdo
  // gerado não ficarem de Congelamentos diferentes.
  const geradoNovo = `${ARQUIVO_GERADO}.novo`;
  await mkdir(dirname(ARQUIVO_GERADO), { recursive: true });
  await writeFile(geradoNovo, conteudoGerado(depoimentos));
  await gravarFotos(fotos);
  await rename(geradoNovo, ARQUIVO_GERADO);

  console.log(
    `${depoimentos.length} Depoimentos congelados (${fotos.size} com foto). ` +
      'Confira com `npm start` e publique com um push na main.',
  );
  if (!depoimentos.length) console.warn('Aviso: nenhum Depoimento visível no Supabase.');
} catch (erro) {
  console.error(`O Congelamento parou e não mudou nada: ${erro.message}`);
  process.exitCode = 1;
}

async function pedir(caminho) {
  const resposta = await fetch(url + caminho, {
    headers: cabecalhosDaChave(chave),
    signal: AbortSignal.timeout(ESPERA_MS),
  });
  if (!resposta.ok) throw new Error(`o Supabase respondeu ${resposta.status} em ${caminho}`);
  return resposta;
}

async function pedirJson(caminho) {
  return (await pedir(caminho)).json();
}

async function pedirFoto(caminho) {
  const resposta = await pedir(`/storage/v1/object/${BALDE_DAS_FOTOS}/${encodeURI(caminho)}`);
  return Buffer.from(await resposta.arrayBuffer());
}

/** Troca a pasta inteira de uma vez: fotos de Depoimentos escondidos não sobram. */
async function gravarFotos(fotos) {
  const nova = `${PASTA_DAS_FOTOS}.novo`;
  await rm(nova, { recursive: true, force: true });
  await mkdir(nova, { recursive: true });
  for (const [nome, bytes] of fotos) await writeFile(join(nova, nome), bytes);
  await rm(PASTA_DAS_FOTOS, { recursive: true, force: true });
  await rename(nova, PASTA_DAS_FOTOS);
}

function conteudoGerado(depoimentos) {
  return [
    '// Gerado pelo Congelamento (`npm run congelar`). Não edite à mão: rode o comando de novo.',
    "import type { DepoimentoCongelado } from './conteudo.model';",
    '',
    `export const depoimentosCongelados: DepoimentoCongelado[] = ${JSON.stringify(depoimentos, null, 2)};`,
    '',
  ].join('\n');
}
