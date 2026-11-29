/** O fuso do site é fixo: America/Sao_Paulo, que não tem horário de verão desde 2019. */
export const FUSO_DO_SITE = '-03:00';

/** O mesmo fuso, como deslocamento em milissegundos em relação ao UTC. */
const FUSO_DO_SITE_MS = -3 * 60 * 60 * 1000;

/** Quarta-feira em `Date#getUTCDay`. */
export const QUARTA = 3;

/** O dia da semana (0 é domingo) do instante, no fuso do site, seja qual for o do aparelho. */
export function diaDaSemanaNoSite(instante: number): number {
  return new Date(instante + FUSO_DO_SITE_MS).getUTCDay();
}

/** O Perfil abre a partir deste instante: 27/12/2026, 00:00 em Brasília. */
export const ABERTURA_DO_PERFIL = Date.parse(`2026-12-27T00:00:00${FUSO_DO_SITE}`);
