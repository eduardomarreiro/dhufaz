/** Segundos como no visor de um MP4: "3:07". */
export function relogioDaFaixa(segundos: number): string {
  const inteiros = Math.floor(segundos);
  return `${Math.floor(inteiros / 60)}:${String(inteiros % 60).padStart(2, '0')}`;
}
