/** As larguras, em px, que o navegador pode escolher para cada foto. */
const LARGURAS = [320, 480, 640, 960, 1280, 1600];
const LARGURA_PADRAO = 640;

export interface ImagemResponsiva {
  src: string;
  /** Vazio quando a origem não sabe entregar outros tamanhos. */
  srcset: string;
}

/**
 * Os endereços de uma foto em vários tamanhos. O Unsplash (imgix) redimensiona e
 * escolhe o formato moderno que o aparelho aceita (`auto=format`: AVIF ou WebP).
 * Outras origens são usadas como vieram.
 */
export function imagemResponsiva(origem: string): ImagemResponsiva {
  if (!origem.startsWith('https://images.unsplash.com/')) return { src: origem, srcset: '' };
  const naLargura = (largura: number) => `${origem}?w=${largura}&q=70&auto=format&fit=max`;
  return {
    src: naLargura(LARGURA_PADRAO),
    srcset: LARGURAS.map((largura) => `${naLargura(largura)} ${largura}w`).join(', '),
  };
}
