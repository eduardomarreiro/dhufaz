const LADO_MAIOR_PX = 800;
const QUALIDADE_DO_JPEG = 0.82;

/** O arquivo escolhido não abre como imagem neste aparelho. */
export class FotoIlegivel extends Error {}

/**
 * Reduz a foto do celular no próprio aparelho, para subir rápido mesmo com
 * internet ruim: lado maior de até 800 px, em JPEG. Nunca amplia. Redesenhar
 * a imagem também descarta os metadados dela, como o local em que foi tirada.
 */
export async function reduzirFoto(arquivo: Blob): Promise<Blob> {
  const endereco = URL.createObjectURL(arquivo);
  try {
    const imagem = new Image();
    imagem.src = endereco;
    await imagem.decode().catch(() => {
      throw new FotoIlegivel();
    });

    const escala = Math.min(1, LADO_MAIOR_PX / Math.max(imagem.naturalWidth, imagem.naturalHeight));
    const tela = document.createElement('canvas');
    tela.width = Math.max(1, Math.round(imagem.naturalWidth * escala));
    tela.height = Math.max(1, Math.round(imagem.naturalHeight * escala));
    const pincel = tela.getContext('2d')!;
    // O JPEG não tem transparência; sem isto, o fundo transparente sairia preto.
    pincel.fillStyle = '#fff';
    pincel.fillRect(0, 0, tela.width, tela.height);
    pincel.drawImage(imagem, 0, 0, tela.width, tela.height);

    return await new Promise<Blob>((resolver, rejeitar) =>
      tela.toBlob(
        (jpeg) => (jpeg ? resolver(jpeg) : rejeitar(new FotoIlegivel())),
        'image/jpeg',
        QUALIDADE_DO_JPEG,
      ),
    );
  } finally {
    URL.revokeObjectURL(endereco);
  }
}
