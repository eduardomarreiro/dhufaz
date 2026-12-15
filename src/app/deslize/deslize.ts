import { Directive, output } from '@angular/core';

/** Quanto o dedo precisa andar na horizontal, em px, para valer como deslize. */
const DESLIZE_MINIMO_PX = 40;

/**
 * O gesto de deslizar o dedo para o lado, num só lugar para a Agenda e o visor do Mural.
 * Quem usa só decide o que fazer com a próxima (1) ou a anterior (-1). O elemento
 * precisa de `touch-action: pan-y` no CSS, para o navegador deixar o gesto horizontal
 * com a gente e continuar rolando a página na vertical.
 */
@Directive({
  selector: '[dhuDeslize]',
  host: {
    '(pointerdown)': 'encostar($event)',
    '(pointerup)': 'soltar($event)',
    '(pointercancel)': 'desistir()',
  },
})
export class Deslize {
  /** Arrastar para a esquerda vira para a próxima, como virar a página. */
  readonly deslizou = output<1 | -1>();

  private inicio?: { ponteiro: number; x: number; y: number };

  protected encostar(evento: PointerEvent): void {
    if (!evento.isPrimary) return;
    this.inicio = { ponteiro: evento.pointerId, x: evento.clientX, y: evento.clientY };
  }

  protected soltar(evento: PointerEvent): void {
    const inicio = this.inicio;
    this.inicio = undefined;
    if (inicio?.ponteiro !== evento.pointerId) return;
    const distancia = evento.clientX - inicio.x;
    // Só vale o gesto mais para os lados do que para cima ou para baixo.
    if (Math.abs(distancia) < DESLIZE_MINIMO_PX) return;
    if (Math.abs(distancia) <= Math.abs(evento.clientY - inicio.y)) return;
    this.deslizou.emit(distancia < 0 ? 1 : -1);
  }

  protected desistir(): void {
    this.inicio = undefined;
  }
}
