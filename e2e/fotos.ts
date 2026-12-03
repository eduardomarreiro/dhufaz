import { Page } from '@playwright/test';

export interface ArquivoDeFoto {
  name: string;
  mimeType: string;
  buffer: Buffer;
}

/** Uma foto PNG do tamanho pedido, desenhada pelo próprio navegador, como se viesse do celular. */
export async function fotoDe(page: Page, largura: number, altura: number): Promise<ArquivoDeFoto> {
  const dataUrl = await page.evaluate(
    ([l, a]) => {
      const tela = document.createElement('canvas');
      tela.width = l;
      tela.height = a;
      const pincel = tela.getContext('2d')!;
      pincel.fillStyle = '#7a3fd0';
      pincel.fillRect(0, 0, l, a);
      return tela.toDataURL('image/png');
    },
    [largura, altura],
  );
  return {
    name: 'foto-do-celular.png',
    mimeType: 'image/png',
    buffer: Buffer.from(dataUrl.split(',')[1], 'base64'),
  };
}

/** Largura e altura de um JPEG, lidas do próprio arquivo. */
export function medidasDoJpeg(bytes: Buffer): { largura: number; altura: number } {
  if (bytes.readUInt16BE(0) !== 0xffd8) throw new Error('Não é um JPEG.');
  let i = 2;
  while (i < bytes.length) {
    const marcador = bytes[i + 1];
    // SOF0 a SOF3: o quadro, com as medidas da imagem.
    if (marcador >= 0xc0 && marcador <= 0xc3) {
      return { altura: bytes.readUInt16BE(i + 5), largura: bytes.readUInt16BE(i + 7) };
    }
    i += 2 + bytes.readUInt16BE(i + 2);
  }
  throw new Error('JPEG sem quadro.');
}
