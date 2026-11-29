/**
 * A máquina de estados do Contador, sem tela nem animação:
 * Entrada → Giro → Trava em 27 → Acerto → Correção → Final.
 * Tocar no número no Final recomeça da Entrada e conta uma repetição.
 */
export type Fase = 'entrada' | 'giro' | 'trava' | 'acerto' | 'correcao' | 'final';

export type Evento =
  | 'girar'
  | 'travar'
  | 'acertar'
  | 'corrigir'
  | 'concluir'
  /** "Reduzir movimento": de qualquer fase direto ao Final. */
  | 'pularAoFinal'
  /** A Dhu tocou no número. */
  | 'tocar';

export interface EstadoDoContador {
  fase: Fase;
  /** Quantas vezes a Dhu já pediu a sequência de novo. */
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
};

/** O estado depois do evento. Um evento fora de hora devolve o mesmo estado. */
export function avancar(estado: EstadoDoContador, evento: Evento): EstadoDoContador {
  const fase = evento === 'pularAoFinal' ? 'final' : TRANSICOES[estado.fase][evento];
  if (!fase) return estado;
  const repeticoes = estado.repeticoes + (evento === 'tocar' ? 1 : 0);
  return { fase, repeticoes };
}
