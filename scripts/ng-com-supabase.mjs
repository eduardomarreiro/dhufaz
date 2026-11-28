/**
 * Roda o `ng` gravando no site o endereço e a chave PÚBLICA do Supabase, lidos
 * das variáveis de ambiente (na Vercel) ou de um `.env.local` (nesta máquina).
 */
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const VARIAVEIS = ['SUPABASE_URL', 'SUPABASE_CHAVE_PUBLICA'];

if (existsSync('.env.local')) process.loadEnvFile('.env.local');

const valores = Object.fromEntries(
  VARIAVEIS.map((nome) => [nome, (process.env[nome] ?? '').trim()]),
);

if (ehChavePrivada(valores.SUPABASE_CHAVE_PUBLICA)) {
  console.error(
    'SUPABASE_CHAVE_PUBLICA recebeu a chave PRIVADA, que ficaria visível para qualquer um. ' +
      'Use a chave "publishable" (ou "anon"). Build interrompido.',
  );
  process.exit(1);
}

const faltando = VARIAVEIS.filter((nome) => !valores[nome]);
if (faltando.length) {
  console.warn(`Aviso: sem ${faltando.join(' e ')}, o Convite não consegue salvar Depoimentos.`);
}

const definicoes = VARIAVEIS.map(
  (nome) => `--define=${nome}=${JSON.stringify(valores[nome].replace(/\/+$/, ''))}`,
);
const { status } = spawnSync(
  process.execPath,
  ['node_modules/@angular/cli/bin/ng.js', ...process.argv.slice(2), ...definicoes],
  { stdio: 'inherit' },
);
process.exit(status ?? 1);

/** As chaves privadas começam com `sb_secret_` ou são um JWT com o papel `service_role`. */
function ehChavePrivada(chave) {
  if (chave.startsWith('sb_secret_')) return true;
  const corpo = chave.split('.')[1];
  if (!corpo) return false;
  try {
    return JSON.parse(Buffer.from(corpo, 'base64url').toString()).role === 'service_role';
  } catch {
    return false;
  }
}
