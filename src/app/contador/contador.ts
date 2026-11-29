import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
} from '@angular/core';
import { CONTEUDO } from '../conteudo/conteudo.token';
import { Sons } from '../som/sons';
import { Animacao, Cena, animarContador } from './animacao';
import { ESTADO_INICIAL, Evento, avancar } from './maquina';

/** O rolo do Giro: de 0 a 9 e o 0 de novo, para a volta não ter emenda. */
const DIGITOS_DO_ROLO = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];

/**
 * "Dhuzinha faz 2_": gira, trava no 27, acende em verde e se corrige para
 * "quase 23". Começa assim que aparece; tocar no número no fim repete.
 */
@Component({
  selector: 'dhu-contador',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './contador.html',
  styleUrl: './contador.css',
})
export class Contador {
  protected readonly textos = inject(CONTEUDO).contador;
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly sons = inject(Sons);
  private estado = ESTADO_INICIAL;
  private animacao?: Animacao;

  protected readonly digitos = DIGITOS_DO_ROLO;
  protected readonly dezena = Math.floor(this.textos.idadeDoGiro / 10);
  protected readonly digitoDoGiro = this.textos.idadeDoGiro % 10;
  protected readonly digitoCorrigido = this.textos.idadeCorrigida % 10;
  protected readonly letrasDoQuase = [...this.textos.quase];
  protected readonly fraseFinal = [
    this.textos.nome,
    this.textos.verbo,
    this.textos.quase,
    this.textos.idadeCorrigida,
  ].join(' ');

  constructor() {
    afterNextRender(() => this.rodarSequencia());
    inject(DestroyRef).onDestroy(() => this.animacao?.encerrar());
  }

  protected tocarNoNumero(): void {
    if (!this.disparar('tocar')) return;
    this.sons.clicar();
    this.rodarSequencia();
  }

  private rodarSequencia(): void {
    this.animacao?.encerrar();
    this.animacao = animarContador(this.cena(), this.textos.tempos, this.digitoDoGiro, (evento) =>
      this.disparar(evento),
    );
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.animacao.pularAoFinal();
      this.disparar('pularAoFinal');
    }
  }

  /** Passa o evento à máquina de estados e diz se o estado mudou. */
  private disparar(evento: Evento): boolean {
    const antes = this.estado;
    this.estado = avancar(antes, evento);
    if (this.estado === antes) return false;
    if (this.estado.fase === 'acerto') this.sons.tocar('acerto');
    return true;
  }

  private cena(): Cena {
    const todos = (seletor: string) => [...this.elemento.querySelectorAll<HTMLElement>(seletor)];
    const um = (seletor: string) => todos(seletor)[0];
    return {
      palavras: todos('.palavra'),
      lcd: um('.lcd'),
      brilho: um('.brilho'),
      dezena: um('.dezena'),
      janelaDoRolo: um('.janela-do-rolo'),
      rolo: um('.rolo'),
      travada: um('.travada'),
      corrigida: um('.corrigida'),
      janelaDoQuase: um('.janela-do-quase'),
      quase: um('.quase'),
      letrasDoQuase: todos('.quase span'),
    };
  }
}
