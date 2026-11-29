import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CONTEUDO } from '../conteudo/conteudo.token';

/**
 * Os créditos do episódio, como no fim de um episódio de Friends, e a última frase
 * da página: um seco "Isso é tudo.".
 */
@Component({
  selector: 'dhu-creditos',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dl class="linhas">
      @for (linha of creditos.linhas; track $index) {
        <div class="linha">
          <dt>{{ linha.funcao }}</dt>
          @for (nome of linha.nomes; track $index) {
            <dd>{{ nome }}</dd>
          }
        </div>
      }
    </dl>
    <p class="fim">{{ creditos.fim }}</p>
  `,
  styleUrl: './creditos.css',
})
export class Creditos {
  protected readonly creditos = inject(CONTEUDO).creditos;
}
