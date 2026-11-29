import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CONTEUDO } from '../conteudo/conteudo.token';

/**
 * O Recado do Autor para a Dhu. Enquanto o Autor não escreve o definitivo,
 * o texto provisório aparece com uma marca bem à vista.
 */
@Component({
  selector: 'dhu-recado',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="folha" [class.provisoria]="recado.provisorio">
      @if (recado.provisorio) {
        <p class="provisorio">{{ recado.provisorio }}</p>
      }
      @for (paragrafo of recado.paragrafos; track $index) {
        <p class="paragrafo">{{ paragrafo }}</p>
      }
      @if (recado.assinatura) {
        <p class="assinatura">{{ recado.assinatura }}</p>
      }
    </article>
  `,
  styleUrl: './recado.css',
})
export class Recado {
  protected readonly recado = inject(CONTEUDO).recado;
}
