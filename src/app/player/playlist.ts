import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  inject,
  input,
  output,
} from '@angular/core';
import { Faixa } from '../conteudo/conteudo.model';

/** A Playlist, como o menu de um MP4: tocar numa Faixa a escolhe. */
@Component({
  selector: 'dhu-playlist',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ol [attr.aria-label]="rotulo()">
      @for (faixa of faixas(); track faixa.video; let posicao = $index) {
        <li>
          <button
            type="button"
            [attr.aria-current]="posicao === atual() ? 'true' : null"
            [disabled]="!disponiveis()[posicao]"
            (click)="escolher.emit(posicao)"
          >
            <span class="titulo">{{ faixa.titulo }}</span>&ngsp;<span class="artista">{{
              faixa.artista
            }}</span>
            @if (!disponiveis()[posicao]) {
              &ngsp;<span class="marca">{{ rotuloDeIndisponivel() }}</span>
            }
          </button>
        </li>
      }
    </ol>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      max-height: 17rem;
      overflow: hidden;
      border-radius: 0.75rem;
      background: rgb(11 6 32 / 0.82);
    }

    ol {
      margin: 0;
      padding: 0.25rem;
      overflow-y: auto;
      overscroll-behavior: contain;
      list-style: none;
      counter-reset: faixa;
    }

    li {
      counter-increment: faixa;
    }

    button {
      display: grid;
      grid-template-columns: 1.6rem minmax(0, 1fr) auto;
      column-gap: 0.4rem;
      width: 100%;
      min-height: 2.75rem;
      align-content: center;
      padding: 0.3rem 0.5rem;
      border: 0;
      border-radius: 0.5rem;
      background: none;
      color: var(--texto);
      font: 500 0.85rem/1.25 var(--fonte-texto);
      text-align: left;
      cursor: pointer;
      touch-action: manipulation;
    }

    button::before {
      content: counter(faixa, decimal-leading-zero);
      grid-row: span 2;
      align-self: center;
      color: var(--texto-suave);
      font-size: 0.7rem;
      font-variant-numeric: tabular-nums;
    }

    .titulo {
      grid-column: 2;
    }

    .artista {
      grid-column: 2;
      color: var(--texto-suave);
      font-size: 0.75rem;
    }

    .marca {
      grid-column: 3;
      grid-row: 1 / span 2;
      align-self: center;
      color: var(--alerta);
      font-size: 0.65rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }

    button[aria-current] {
      background: var(--holografico);
      color: var(--noite-0);
    }

    button[aria-current]::before,
    button[aria-current] .artista {
      color: var(--noite-2);
    }

    button:disabled {
      cursor: default;
    }

    button:disabled .titulo {
      text-decoration: line-through;
      opacity: 0.55;
    }
  `,
})
export class Playlist {
  readonly rotulo = input.required<string>();
  readonly rotuloDeIndisponivel = input.required<string>();
  readonly faixas = input.required<readonly Faixa[]>();
  readonly atual = input.required<number>();
  readonly disponiveis = input.required<readonly boolean[]>();
  readonly escolher = output<number>();

  constructor() {
    const elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    // A Faixa atual fica à vista no menu, sem rolar a página.
    afterRenderEffect(() => {
      const linha = elemento.querySelectorAll('li')[this.atual()];
      const menu = linha?.parentElement;
      if (!menu) return;
      const deslocamento = linha.getBoundingClientRect().top - menu.getBoundingClientRect().top;
      if (deslocamento < 0) menu.scrollTop += deslocamento;
      else if (deslocamento + linha.offsetHeight > menu.clientHeight) {
        menu.scrollTop += deslocamento + linha.offsetHeight - menu.clientHeight;
      }
    });
  }
}
