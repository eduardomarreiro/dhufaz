import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { CONTEUDO } from '../conteudo/conteudo.token';
import { Espaco, maiorEspacoLivre } from '../perfil/nada-por-cima';
import { Relogio } from '../relogio/relogio';
import { RegistroDeEasterEggs } from './registro';

/** Quanto tempo o cartão fica na tela, em milissegundos. */
const DURACAO_DO_CARTAO_MS = 3500;

/**
 * "Muitas horas depois…" (Bob Esponja): quando a Dhu volta ao site depois de deixá-lo em
 * segundo plano por pelo menos o tempo mínimo do conteúdo, um cartão de passagem de
 * tempo ocupa a tela por um instante. É um Easter egg.
 *
 * O cartão não recebe toques e fica no maior espaço livre da tela, fora do vídeo do
 * Player (ADR-0001).
 */
@Component({
  selector: 'dhu-muitas-horas-depois',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:visibilitychange)': 'mudouAVisibilidade()',
    '(window:scroll)': 'reposicionar()',
    '(window:resize)': 'reposicionar()',
  },
  template: `
    <div role="status">
      @if (espaco(); as espaco) {
        <p
          class="cartao"
          [style.left.px]="espaco.left"
          [style.top.px]="espaco.top"
          [style.width.px]="espaco.width"
          [style.height.px]="espaco.height"
        >
          <span class="texto">{{ conteudo.cartao }}</span>
        </p>
      }
    </div>
  `,
  styles: `
    .cartao {
      position: fixed;
      z-index: 15;
      display: grid;
      place-items: center;
      margin: 0;
      padding: 1.5rem;
      background:
        radial-gradient(circle at 50% 50%, transparent 0 30%, rgb(11 6 32 / 0.55) 100%),
        linear-gradient(
          160deg,
          var(--crepusculo-ambar),
          var(--crepusculo-malva) 55%,
          var(--crepusculo-roxo)
        );
      pointer-events: none;
      animation: passar ${DURACAO_DO_CARTAO_MS}ms ease both;
    }

    .texto {
      font-family: var(--fonte-display);
      font-style: italic;
      font-size: clamp(2.6rem, 11vw, 5rem);
      line-height: 1;
      text-align: center;
      color: #fff6e0;
      text-shadow:
        0.06em 0.06em 0 var(--noite-1),
        0 0 0.6em rgb(255 246 224 / 0.45);
      transform: rotate(-4deg);
    }

    @keyframes passar {
      0%,
      100% {
        opacity: 0;
      }
      12%,
      85% {
        opacity: 1;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .cartao {
        animation: none;
      }
    }
  `,
})
export class MuitasHorasDepois {
  protected readonly conteudo = inject(CONTEUDO).easterEggs.muitasHorasDepois;
  private readonly relogio = inject(Relogio);
  private readonly registro = inject(RegistroDeEasterEggs);

  /** Onde o cartão está, enquanto está na tela. */
  protected readonly espaco = signal<Espaco | undefined>(undefined);

  private saiuEm?: number;
  private esconder?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.esconder));
  }

  /** Se a página rolar com o cartão na tela, ele continua fora do vídeo. */
  protected reposicionar(): void {
    if (this.espaco()) this.espaco.set(maiorEspacoLivre());
  }

  protected mudouAVisibilidade(): void {
    const agora = this.relogio.atualizar();
    if (document.visibilityState === 'hidden') {
      this.saiuEm = agora;
      return;
    }
    const saiuEm = this.saiuEm;
    this.saiuEm = undefined;
    if (saiuEm === undefined || agora - saiuEm < this.conteudo.minimoFora * 1000) return;

    this.espaco.set(maiorEspacoLivre());
    this.registro.encontrar('muitasHorasDepois');
    clearTimeout(this.esconder);
    this.esconder = setTimeout(() => this.espaco.set(undefined), DURACAO_DO_CARTAO_MS);
  }
}
