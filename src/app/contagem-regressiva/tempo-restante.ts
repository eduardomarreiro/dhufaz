export interface TempoRestante {
  dias: number;
  horas: number;
  minutos: number;
}

const MINUTO_MS = 60_000;

/**
 * Quanto falta de `agora` até `alvo`, em dias, horas e minutos.
 * Arredonda para cima ao minuto, para nunca mostrar zero antes da hora.
 */
export function tempoRestante(agora: number, alvo: number): TempoRestante {
  const totalMinutos = Math.max(0, Math.ceil((alvo - agora) / MINUTO_MS));
  return {
    dias: Math.floor(totalMinutos / (24 * 60)),
    horas: Math.floor(totalMinutos / 60) % 24,
    minutos: totalMinutos % 60,
  };
}
