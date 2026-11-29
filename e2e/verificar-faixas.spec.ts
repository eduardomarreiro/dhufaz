import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { AddressInfo } from 'node:net';
import { expect, test } from '@playwright/test';

const CONTEUDO_DE_EXEMPLO = 'src/app/conteudo/conteudo.exemplo.ts';

/** Roda o comando do Autor contra um oEmbed falso, que responde por id de vídeo. */
test.describe('Verificação das Faixas', () => {
  test('diz, Faixa por Faixa, quais podem ser incorporadas', async () => {
    const { saida, codigo, pedidos } = await verificar({
      'video-um-01': 200,
      'video-dois1': 401,
      'video-tres1': 404,
      'video-quatro': 500,
    });

    expect(pedidos).toEqual(['video-um-01', 'video-dois1', 'video-tres1', 'video-quatro']);
    expect(linhaDe(saida, 'video-um-01')).toBe(
      'OK     Primeira de exemplo, Banda A (video-um-01): pode ser incorporada. ' +
        'No YouTube: "Clipe video-um-01", canal Canal de exemplo',
    );
    expect(linhaDe(saida, 'video-dois1')).toBe(
      'FALHA  Segunda de exemplo, Banda B (video-dois1): o dono do vídeo não deixa incorporar',
    );
    expect(linhaDe(saida, 'video-tres1')).toBe(
      'FALHA  Terceira de exemplo, Banda C (video-tres1): vídeo não encontrado',
    );
    expect(linhaDe(saida, 'video-quatro')).toBe(
      '?      Quarta de exemplo, Banda D (video-quatro): não consegui verificar (HTTP 500)',
    );
    expect(saida).toContain('1 de 4 Faixas passaram.');
    expect(codigo).toBe(1);
  });

  test('termina sem erro quando todas passam', async () => {
    const { saida, codigo } = await verificar({
      'video-um-01': 200,
      'video-dois1': 200,
      'video-tres1': 200,
      'video-quatro': 200,
    });

    expect(saida).toContain('4 de 4 Faixas passaram.');
    expect(codigo).toBe(0);
  });

  test('sem internet, diz que não conseguiu verificar', async () => {
    const { saida, codigo } = await rodar('http://127.0.0.1:1/oembed');

    expect(linhaDe(saida, 'video-um-01')).toContain('não consegui verificar (sem resposta)');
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
