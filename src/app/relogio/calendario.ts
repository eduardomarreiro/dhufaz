/** O fuso do site é fixo: America/Sao_Paulo, que não tem horário de verão desde 2019. */
export const FUSO_DO_SITE = '-03:00';

/** O Perfil abre a partir deste instante: 27/12/2026, 00:00 em Brasília. */
export const ABERTURA_DO_PERFIL = Date.parse(`2026-12-27T00:00:00${FUSO_DO_SITE}`);
