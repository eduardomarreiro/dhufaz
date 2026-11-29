/**
 * Os sete Easter eggs do Perfil. A ordem é a das Regras: "Regra nº 1" é o primeiro.
 */
export const EASTER_EGGS = [
  'teimosia',
  'quartaRosa',
  'lumos',
  'meteoro',
  'porQueRoxo',
  'muitasHorasDepois',
  'ohana',
] as const;

export type EasterEgg = (typeof EASTER_EGGS)[number];
