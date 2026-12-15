import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { AddressInfo } from 'node:net';
import { expect, test } from '@playwright/test';
import { exemplo } from './apoio';

const CONTEUDO_DE_EXEMPLO = 'src/app/conteudo/conteudo.exemplo.ts';
const [primeira, segunda, terceira, quarta] = exemplo.player.playlist;

/** Roda o comando do Autor contra um oEmbed falso, que responde por id de vídeo. */
test.describe('Verificação das Faixas', () => {
  test('diz, Faixa por Faixa, quais podem ser incorporadas', async () => {
    const { saida, codigo, pedidos } = await verificar({
      [primeira.video]: 200,
      [segunda.video]: 401,
      [terceira.video]: 404,
      [quarta.video]: 500,
    });

    expect(pedidos).toEqual([primeira.video, segunda.video, terceira.video, quarta.video]);
    expect(linhaDe(saida, primeira.video)).toBe(
      `OK     ${primeira.titulo}, ${primeira.artista} (${primeira.video}): pode ser incorporada. ` +
        `No YouTube: "Clipe ${primeira.video}", canal Canal de exemplo`,
    );
    expect(linhaDe(saida, segunda.video)).toBe(
      `FALHA  ${segunda.titulo}, ${segunda.artista} (${segunda.video}): o dono do vídeo não deixa incorporar`,
    );
    expect(linhaDe(saida, terceira.video)).toBe(
      `FALHA  ${terceira.titulo}, ${terceira.artista} (${terceira.video}): vídeo não encontrado`,
    );
    expect(linhaDe(saida, quarta.video)).toBe(
      `?      ${quarta.titulo}, ${quarta.artista} (${quarta.video}): não consegui verificar (HTTP 500)`,
    );
    expect(saida).toContain('1 de 4 Faixas passaram.');
    expect(codigo).toBe(1);
  });

  test('termina sem erro quando todas passam', async () => {
    const { saida, codigo } = await verificar({
      [primeira.video]: 200,
      [segunda.video]: 200,
      [terceira.video]: 200,
      [quarta.video]: 200,
    });

    expect(saida).toContain('4 de 4 Faixas passaram.');
    expect(codigo).toBe(0);
  });

  test('sem internet, diz que não conseguiu verificar', async () => {
    const { saida, codigo } = await rodar('http://127.0.0.1:1/oembed');

    expect(linhaDe(saida, primeira.video)).toContain('não consegui verificar (sem resposta)');
    expect(codigo).toBe(1);
  });
});

async function verificar(respostas: Record<string, number>) {
  const pedidos: string[] = [];
  const servidor = createServer((pedido, resposta) => {
    const endereco = new URL(pedido.url!, 'http://localhost').searchParams.get('url')!;
    const video = new URL(endereco).searchParams.get('v')!;
    pedidos.push(video);
    resposta.writeHead(respostas[video] ?? 404, { 'content-type': 'application/json' });
    resposta.end(JSON.stringify({ title: `Clipe ${video}`, author_name: 'Canal de exemplo' }));
  });
  await new Promise<void>((pronto) => servidor.listen(0, '127.0.0.1', pronto));
  const { port } = servidor.address() as AddressInfo;
  try {
    return { ...(await rodar(`http://127.0.0.1:${port}/oembed`)), pedidos };
  } finally {
    servidor.close();
  }
}

function rodar(oembed: string): Promise<{ saida: string; codigo: number | null }> {
  const comando = spawn(process.execPath, ['scripts/verificar-faixas.mjs', CONTEUDO_DE_EXEMPLO], {
    env: { ...process.env, YOUTUBE_OEMBED: oembed },
  });
  let saida = '';
  comando.stdout.on('data', (parte) => (saida += parte));
  comando.stderr.on('data', (parte) => (saida += parte));
  return new Promise((pronto) => comando.on('close', (codigo) => pronto({ saida, codigo })));
}

function linhaDe(saida: string, video: string): string {
  return saida.split(/\r?\n/).find((linha) => linha.includes(`(${video})`)) ?? '';
}
