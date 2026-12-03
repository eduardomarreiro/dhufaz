import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/**
 * O cartão de título que abre cada seção do Perfil, no estilo dos episódios de
 * Friends ("Aquele em que…"). O texto vem sempre do conteúdo.
 */
@Component({
  selector: 'dhu-cartao-de-titulo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="numero" aria-hidden="true">{{ numeroComDoisDigitos() }}</span>
    <h2 class="texto" [id]="idDoTitulo()">{{ texto() }}</h2>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      align-items: start;
      column-gap: 0.9rem;
    }

    .numero {
      padding-top: 0.55em;
      font: 600 0.8rem/1 var(--fonte-texto);
      letter-spacing: 0.16em;
      font-variant-numeric: tabular-nums;
      background: var(--cromado);
      background-clip: text;
      -webkit-background-clip: text;
      color: transparent;
    }

    .texto {
      margin: 0;
      font-family: var(--fonte-display);
      font-style: italic;
      font-weight: 400;
      font-size: var(--tamanho-do-titulo, clamp(2.25rem, 10.5vw, 4.5rem));
      line-height: 0.98;
      letter-spacing: -0.015em;
      text-wrap: balance;
      overflow-wrap: break-word;
    }

    /* Entra ao aparecer na tela, conduzido pela própria rolagem (sem JavaScript). */
    @supports (animation-timeline: view()) {
      @media (prefers-reduced-motion: no-preference) {
        :host {
          animation: entrar linear both;
          animation-timeline: view();
          animation-range: entry 0% entry 70%;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        :host {
          animation: aparecer linear both;
          animation-timeline: view();
          animation-range: entry 0% entry 60%;
        }
      }
    }

    @keyframes entrar {
      from {
        opacity: 0;
        transform: translateY(1.5rem);
      }
    }

    @keyframes aparecer {
      from {
        opacity: 0;
      }
    }
  `,
})
export class CartaoDeTitulo {
  readonly texto = input.required<string>();
  /** O id do título, para a seção se nomear por ele (`aria-labelledby`). */
  readonly idDoTitulo = input.required<string>();
  /** A posição da seção no Perfil, mostrada como número de episódio. */
  readonly numero = input.required<number>();

  protected readonly numeroComDoisDigitos = computed(() => String(this.numero()).padStart(2, '0'));
}
