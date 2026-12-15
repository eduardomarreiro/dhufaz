import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { CONTEUDO } from '../conteudo/conteudo.token';
import { RegistroDeEasterEggs } from '../easter-eggs/registro';
import { Sons } from '../som/sons';
import { Cena, animarContador } from './animacao';
import { criarSequencia } from './sequencia';

/** O rolo do Giro: de 0 a 9 e o 0 de novo, para a volta não ter emenda. */
const DIGITOS_DO_ROLO = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];

/**
 * "Dhuzinha faz 2_": gira, trava no 27, acende em verde e se corrige para
 * "quase 23". Começa assim que aparece; tocar no número no fim repete, até o
 * Contador se cansar (a Teimosia, um Easter egg).
 */
@Component({
  selector: 'dhu-contador',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './contador.html',
  styleUrl: './contador.css',
})
export class Contador {
  private readonly conteudo = inject(CONTEUDO);
  protected readonly textos = this.conteudo.contador;
  private readonly teimosia = this.conteudo.easterEggs.teimosia;
  private readonly easterEggs = inject(RegistroDeEasterEggs);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly sons = inject(Sons);
  private readonly sequencia = criarSequencia({
    iniciarAnimacao: (avisar) =>
      animarContador(this.cena(), this.textos.tempos, this.digitoDoGiro, avisar),
    efeitos: {
      clicou: () => this.sons.clicar(),
      acertou: () => this.sons.tocar('acerto'),
      teimou: () => {
        this.easterEggs.encontrar('teimosia');
        this.confissao.set(this.teimosia.frase);
      },
      sossegou: () => this.confissao.set(undefined),
    },
    repeticoesAntesDaTeimosia: this.teimosia.repeticoes,
    duracaoDaTeimosia: this.teimosia.duracao,
    movimentoReduzido: () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  });

  /** A frase da Teimosia, enquanto o Contador admite o 27. */
  protected readonly confissao = signal<string | undefined>(undefined);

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
    afterNextRender(() => this.sequencia.iniciar());
    inject(DestroyRef).onDestroy(() => this.sequencia.encerrar());
  }

  protected tocarNoNumero(): void {
    this.sequencia.tocar();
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
