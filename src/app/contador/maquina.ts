/**
 * A máquina de estados do Contador, sem tela nem animação:
 * Entrada → Giro → Trava em 27 → Acerto → Correção → Final.
 * Tocar no número no Final recomeça da Entrada e conta uma repetição. Depois de
 * repetições demais, o toque leva à Teimosia: o Contador se cansa e volta ao Final.
 */
export type Fase = 'entrada' | 'giro' | 'trava' | 'acerto' | 'correcao' | 'final' | 'teimosia';

export type Evento =
  | 'girar'
  | 'travar'
  | 'acertar'
  | 'corrigir'
  | 'concluir'
  /** "Reduzir movimento": de qualquer fase direto ao Final. */
  | 'pularAoFinal'
  /** A Dhu tocou no número. */
  | 'tocar'
  /** O Contador terminou de admitir o 27 e volta ao Final. */
  | 'sossegar';

export interface EstadoDoContador {
  fase: Fase;
  /** Quantas vezes a Dhu já pediu a sequência de novo desde a última Teimosia. */
  repeticoes: number;
}

export const ESTADO_INICIAL: EstadoDoContador = { fase: 'entrada', repeticoes: 0 };

const TRANSICOES: Record<Fase, Partial<Record<Evento, Fase>>> = {
  entrada: { girar: 'giro' },
  giro: { travar: 'trava' },
  trava: { acertar: 'acerto' },
  acerto: { corrigir: 'correcao' },
  correcao: { concluir: 'final' },
  final: { tocar: 'entrada' },
  teimosia: { sossegar: 'final' },
};

/**
 * O estado depois do evento. Um evento fora de hora devolve o mesmo estado.
 * `repeticoesAntesDaTeimosia` é quantas repetições normais a Dhu ganha antes de o
 * Contador se cansar.
 */
export function avancar(
  estado: EstadoDoContador,
  evento: Evento,
  repeticoesAntesDaTeimosia = Infinity,
): EstadoDoContador {
  if (
    estado.fase === 'final' &&
    evento === 'tocar' &&
    estado.repeticoes >= repeticoesAntesDaTeimosia
  ) {
    return { fase: 'teimosia', repeticoes: 0 };
  }
  const fase = evento === 'pularAoFinal' ? 'final' : TRANSICOES[estado.fase][evento];
  if (!fase) return estado;
  const repeticoes = estado.repeticoes + (evento === 'tocar' ? 1 : 0);
  return { fase, repeticoes };
}
