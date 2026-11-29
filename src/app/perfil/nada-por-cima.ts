/**
 * O que nada pode cobrir: a tela do Player, onde mora o vídeo do YouTube (ADR-0001).
 * Quem aparece fixo por cima da página consulta estas funções para desviar dela.
 */
const NADA_POR_CIMA = '[data-nada-por-cima]';

export interface Caixa {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Um pedaço da tela, em px a partir do canto de cima à esquerda. */
export interface Espaco {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Se a caixa (em coordenadas da tela) cruza algo que nada pode cobrir. */
export function cobreOQueNadaPodeCobrir(caixa: Caixa): boolean {
  return intocaveis().some((tela) => cruzam(caixa, tela));
}

/**
 * O maior pedaço da tela que não cruza nada que não pode ser coberto: a tela inteira,
 * se o vídeo não estiver à vista; senão, a maior faixa acima, abaixo ou ao lado dele.
 */
export function maiorEspacoLivre(): Espaco {
  const tela: Caixa = { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
  const aVista = intocaveis().filter((caixa) => cruzam(caixa, tela));
  if (!aVista.length) return espaco(tela);
  const ocupado: Caixa = {
    left: Math.max(0, Math.min(...aVista.map((caixa) => caixa.left))),
    top: Math.max(0, Math.min(...aVista.map((caixa) => caixa.top))),
    right: Math.min(tela.right, Math.max(...aVista.map((caixa) => caixa.right))),
    bottom: Math.min(tela.bottom, Math.max(...aVista.map((caixa) => caixa.bottom))),
  };
  const faixas = [
    { ...tela, bottom: ocupado.top },
    { ...tela, top: ocupado.bottom },
    { ...tela, right: ocupado.left },
    { ...tela, left: ocupado.right },
  ].map(espaco);
  return faixas.reduce((maior, faixa) =>
    faixa.width * faixa.height > maior.width * maior.height ? faixa : maior,
  );
}

/**
 * A caixa onde está, se não cobrir nada; se cobrir, a mesma caixa centrada no maior
 * espaço livre da tela.
 */
export function desviarDoQueNadaPodeCobrir(caixa: Espaco): Espaco {
  const { left, top, width, height } = caixa;
  if (!cobreOQueNadaPodeCobrir({ left, top, right: left + width, bottom: top + height })) {
    return caixa;
  }
  const livre = maiorEspacoLivre();
  return {
    left: livre.left + Math.max(0, (livre.width - width) / 2),
    top: livre.top + Math.max(0, (livre.height - height) / 2),
    width,
    height,
  };
}

function intocaveis(): DOMRect[] {
  return Array.from(document.querySelectorAll(NADA_POR_CIMA), (elemento) =>
    elemento.getBoundingClientRect(),
  );
}

function cruzam(a: Caixa, b: Caixa): boolean {
  return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
}

function espaco(caixa: Caixa): Espaco {
  return {
    left: caixa.left,
    top: caixa.top,
    width: Math.max(0, caixa.right - caixa.left),
    height: Math.max(0, caixa.bottom - caixa.top),
  };
}
