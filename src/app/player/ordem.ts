/** Quais posições da Playlist tocar em seguida, saltando as Faixas indisponíveis. */

/**
 * A Faixa disponível seguinte (`passo` 1) ou anterior (`passo` -1), dando a volta nas
 * pontas. `undefined` se nenhuma está disponível.
 */
export function vizinha(
  atual: number,
  passo: 1 | -1,
  disponiveis: readonly boolean[],
): number | undefined {
  const total = disponiveis.length;
  for (let salto = 1; salto <= total; salto++) {
    const posicao = (((atual + passo * salto) % total) + total) % total;
    if (disponiveis[posicao]) return posicao;
  }
  return undefined;
}

/**
 * Uma Faixa disponível ao acaso, diferente da atual sempre que houver outra.
 * `sorte` é um número em [0, 1).
 */
export function sorteada(
  atual: number,
  disponiveis: readonly boolean[],
  sorte: number,
): number | undefined {
  const outras = disponiveis.flatMap((disponivel, posicao) =>
    disponivel && posicao !== atual ? [posicao] : [],
  );
  if (!outras.length) return disponiveis[atual] ? atual : undefined;
  return outras[Math.floor(sorte * outras.length)];
}
