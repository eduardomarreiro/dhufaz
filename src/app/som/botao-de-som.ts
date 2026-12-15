import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CONTEUDO } from '../conteudo/conteudo.token';
import { Sons } from './sons';

/** O botão discreto, no canto da tela, que liga e desliga os efeitos sonoros. */
@Component({
  selector: 'dhu-botao-de-som',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      [attr.aria-label]="sons.ligados() ? textos.desligar : textos.ligar"
      (click)="sons.alternar()"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 9h3.5L12 5v14l-4.5-4H4z" />
        @if (sons.ligados()) {
          <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" />
        } @else {
          <path d="m15.5 9.5 5 5m0-5-5 5" />
        }
      </svg>
    </button>
  `,
  styles: `
    :host {
      position: fixed;
      right: calc(env(safe-area-inset-right) + 0.75rem);
      bottom: calc(env(safe-area-inset-bottom) + 0.75rem);
      z-index: var(--camada-controles);
    }

    button {
      display: grid;
      place-items: center;
      width: 2.75rem;
      height: 2.75rem;
      padding: 0;
      border: 1px solid rgb(239 230 255 / 0.2);
      border-radius: 50%;
      background: rgb(11 6 32 / 0.55);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      color: var(--texto-suave);
      cursor: pointer;
      touch-action: manipulation;
    }

    svg {
      width: 1.35rem;
      height: 1.35rem;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.6;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
  `,
})
export class BotaoDeSom {
  protected readonly sons = inject(Sons);
  protected readonly textos = inject(CONTEUDO).som;
}
