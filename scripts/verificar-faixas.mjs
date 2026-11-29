/**
 * Pergunta ao oEmbed do YouTube, Faixa por Faixa, se o vídeo pode ser incorporado.
 *
 *   npm run faixas
 *
 * Sai com erro se alguma Faixa falhar ou não puder ser verificada.
 */
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const OEMBED = process.env.YOUTUBE_OEMBED ?? 'https://www.youtube.com/oembed';
const ESPERA_MS = 15_000;

const MOTIVOS = {
  400: 'o id do vídeo não é válido',
  401: 'o dono do vídeo não deixa incorporar',
  403: 'o vídeo é privado ou restrito',
  404: 'vídeo não encontrado',
};

const arquivo = process.argv[2] ?? 'src/app/conteudo/conteudo.ts';
// O Node lê o TypeScript direto: o arquivo de conteúdo só tem importação de tipos.
const { conteudo } = await import(pathToFileURL(resolve(arquivo)).href);
const faixas = conteudo.player.playlist;

let passaram = 0;
for (const { video, titulo, artista } of faixas) {
  const { marca, detalhe } = await verificar(video);
  if (marca === 'OK') passaram++;
  console.log(`${marca.padEnd(7)}${titulo}, ${artista} (${video}): ${detalhe}`);
}

console.log(`\n${passaram} de ${faixas.length} Faixas passaram.`);
if (passaram < faixas.length) {
  console.log(
    `Troque o id das marcadas com FALHA em ${arquivo}. Nas marcadas com ?, rode de novo.`,
  );
  process.exitCode = 1;
}
console.log(
  'Passar aqui não garante tudo: algumas gravadoras só bloqueiam na hora de tocar. ' +
    'Confira também no próprio Player.',
);

async function verificar(video) {
  const endereco = new URL(OEMBED);
  endereco.searchParams.set('format', 'json');
  endereco.searchParams.set('url', `https://www.youtube.com/watch?v=${video}`);
  try {
    const resposta = await fetch(endereco, { signal: AbortSignal.timeout(ESPERA_MS) });
    if (MOTIVOS[resposta.status]) return { marca: 'FALHA', detalhe: MOTIVOS[resposta.status] };
    if (!resposta.ok) return semResposta(`HTTP ${resposta.status}`);
    const { title, author_name } = await resposta.json();
    return {
      marca: 'OK',
      detalhe: `pode ser incorporada. No YouTube: "${title}", canal ${author_name}`,
    };
  } catch {
    return semResposta('sem resposta');
  }
}

function semResposta(motivo) {
  return { marca: '?', detalhe: `não consegui verificar (${motivo})` };
}
