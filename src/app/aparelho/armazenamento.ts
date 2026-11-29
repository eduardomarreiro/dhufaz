/**
 * O que o site lembra neste aparelho (armazenamento local). Sem armazenamento
 * (modo privado antigo, cota cheia), a escolha vale só nesta visita.
 */
export function lembrar(chave: string, valor: string): void {
  try {
    localStorage.setItem(chave, valor);
  } catch {
    // Nada a fazer: o site continua funcionando, só não lembra.
  }
}

export function lembrado(chave: string): string | null {
  try {
    return localStorage.getItem(chave);
  } catch {
    return null;
  }
}
