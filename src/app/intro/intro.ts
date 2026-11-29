import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { CONTEUDO } from '../conteudo/conteudo.token';
import { CartaoDeTitulo } from '../perfil/cartao-de-titulo';
import { Sons } from '../som/sons';

/**
 * A tela de entrada no estilo das intros em Flash de 2005. O primeiro toque da
 * Dhu acontece aqui, e "pular intro" é a piada: leva ao mesmo lugar.
 */
@Component({
  selector: 'dhu-intro',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CartaoDeTitulo],
  templateUrl: './intro.html',
  styleUrl: './intro.css',
})
export class Intro {
  /** O cartão de título que abre a Intro. */
  readonly cartao = input.required<string>();
  readonly entrar = output<void>();

  protected readonly textos = inject(CONTEUDO).intro;
  private readonly sons = inject(Sons);

  protected tocarParaEntrar(): void {
    // O áudio só pode ser liberado de dentro do próprio toque.
    this.sons.clicar();
    this.sons.tocar('abertura');
    this.entrar.emit();
  }
}
