/** As partituras dos efeitos sonoros, todas originais. */
export interface Nota {
  /** Frequência no começo, em Hz. */
  de: number;
  /** Frequência no fim, se a nota escorrega. */
  para?: number;
  /** Segundos depois do pedido. */
  inicio: number;
  duracao: number;
  /** De 0 a 1. */
  volume: number;
  onda: OscillatorType;
}

export type Efeito = 'clique' | 'abertura' | 'acerto';

export const EFEITOS: Record<Efeito, readonly Nota[]> = {
  clique: [{ de: 1900, para: 700, inicio: 0, duracao: 0.05, volume: 0.12, onda: 'square' }],
  // Um arpejo que sobe, com um brilho no fim, como uma intro "carregada".
  abertura: [
    { de: 150, para: 900, inicio: 0, duracao: 0.45, volume: 0.07, onda: 'sawtooth' },
    { de: 523.25, inicio: 0.06, duracao: 0.22, volume: 0.12, onda: 'triangle' },
    { de: 659.25, inicio: 0.15, duracao: 0.22, volume: 0.12, onda: 'triangle' },
    { de: 987.77, inicio: 0.24, duracao: 0.28, volume: 0.12, onda: 'triangle' },
    { de: 1318.51, inicio: 0.34, duracao: 0.7, volume: 0.1, onda: 'sine' },
  ],
  // Duas notas claras: "deu certo".
  acerto: [
    { de: 1318.51, inicio: 0, duracao: 0.18, volume: 0.16, onda: 'sine' },
    { de: 1975.53, inicio: 0.09, duracao: 0.6, volume: 0.16, onda: 'sine' },
    { de: 3951.07, inicio: 0.09, duracao: 0.35, volume: 0.04, onda: 'sine' },
  ],
};
