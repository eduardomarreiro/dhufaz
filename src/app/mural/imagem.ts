/** As larguras, em px, que o navegador pode escolher para cada foto do Unsplash. */
const LARGURAS = [320, 480, 640, 960, 1280, 1600];
const LARGURA_PADRAO = 640;
/** As larguras pré-geradas em `public/mural/otimizadas/` para fotos locais. */
const LARGURAS_LOCAIS = [480, 640, 960];

export interface ImagemResponsiva {
  src: string;
  /** Vazio quando a origem não sabe entregar outros tamanhos. */
  srcset: string;
  /** Variantes AVIF locais em vários tamanhos, quando disponíveis. */
  avif: string;
  /** Variantes WebP locais em vários tamanhos, quando disponíveis. */
  webp: string;
}

/**
 * Os endereços de uma foto em vários tamanhos. O Unsplash (imgix) redimensiona e
 * escolhe o formato moderno que o aparelho aceita (`auto=format`: AVIF ou WebP).
 * Fotos locais em `/mural/` usam as variantes AVIF e WebP geradas por `scripts/otimizar-mural.mjs`.
 */
export function imagemResponsiva(origem: string): ImagemResponsiva {
  if (origem.startsWith('https://images.unsplash.com/')) {
    const naLargura = (largura: number) => `${origem}?w=${largura}&q=70&auto=format&fit=max`;
    return {
      src: naLargura(LARGURA_PADRAO),
      srcset: LARGURAS.map((largura) => `${naLargura(largura)} ${largura}w`).join(', '),
      avif: '',
      webp: '',
    };
  }
  const local = origem.match(/^\/mural\/([^/?#]+)\.(jpe?g|png)$/i);
  if (local) {
    const base = local[1];
    return {
      src: origem,
      srcset: '',
      avif: LARGURAS_LOCAIS.map(
        (largura) => `/mural/otimizadas/${base}-${largura}w.avif ${largura}w`,
      ).join(', '),
      webp: LARGURAS_LOCAIS.map(
        (largura) => `/mural/otimizadas/${base}-${largura}w.webp ${largura}w`,
      ).join(', '),
    };
  }
  return { src: origem, srcset: '', avif: '', webp: '' };
}
