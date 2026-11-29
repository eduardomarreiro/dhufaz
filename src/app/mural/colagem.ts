/**
 * Onde cada polaroide cai na colagem. Tudo deriva do identificador da foto, então a
 * colagem é a mesma em toda visita e trocar uma foto não mexe nas outras.
 */
export interface PosicaoNaColagem {
  /** Inclinação, em graus. Nunca reta: entre 2° e 7°, para um lado ou para o outro. */
  giro: number;
  /** Deslocamento para os lados, em % da largura da própria foto. */
  desvioX: number;
  /** Deslocamento para cima ou para baixo, em % da altura da própria foto. */
  desvioY: number;
  /** Qual fica por cima quando duas se encostam. */
  camada: number;
}

export function posicaoNaColagem(id: string): PosicaoNaColagem {
  const sorteio = sorteador(id);
  const lado = sorteio() < 0.5 ? -1 : 1;
  return {
    giro: arredondar(lado * (2 + sorteio() * 5)),
    desvioX: arredondar((sorteio() - 0.5) * 8),
    desvioY: arredondar((sorteio() - 0.5) * 10),
    camada: 1 + Math.floor(sorteio() * 9),
  };
}

/**
 * Uma sequência de números em [0, 1) que só depende do texto: FNV-1a para a semente
 * e mulberry32 para a sequência.
 */
function sorteador(texto: string): () => number {
  let semente = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) {
    semente = Math.imul(semente ^ texto.charCodeAt(i), 0x01000193);
  }
  return () => {
    semente = (semente + 0x6d2b79f5) | 0;
    let t = Math.imul(semente ^ (semente >>> 15), 1 | semente);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function arredondar(valor: number): number {
  return Math.round(valor * 10) / 10;
}
