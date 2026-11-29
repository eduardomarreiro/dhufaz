import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
  signal,
} from '@angular/core';
import { CONTEUDO } from '../conteudo/conteudo.token';
import { Placar, RegistroDeEasterEggs } from './registro';

/** Quanto tempo o anúncio fica na tela, em milissegundos. */
const DURACAO_DO_ANUNCIO_MS = 3200;

/**
 * O Acerto de um Easter egg: um selo verde no alto da tela, "Segredo encontrado!" com o
 * placar, que some sozinho. O som vem do registro.
 */
@Component({
  selector: 'dhu-anuncio-do-acerto',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="anuncio" role="status">
      @if (placar(); as placar) {
        <span class="selo">
          {{ textos.encontrado }}
          <span class="placar">{{ placar.encontrados }}/{{ placar.total }}</span>
        </span>
      }
    </p>
  `,
  styles: `
    :host {
      position: fixed;
      top: calc(env(safe-area-inset-top) + 0.75rem);
      left: 0;
      right: 0;
      z-index: 20;
      display: flex;
      justify-content: center;
      pointer-events: none;
    }

    .anuncio {
      margin: 0;
      color: var(--acerto);
    }

    .selo {
      display: inline-flex;
      align-items: baseline;
      gap: 0.6rem;
      padding: 0.55rem 1.1rem;
      border: 1px solid var(--acerto-halo);
      border-radius: 999px;
      background: rgb(11 6 32 / 0.8);
      box-shadow: 0 0 1.5rem var(--acerto-apagado);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      font-family: var(--fonte-display);
      font-style: italic;
      font-size: 1.25rem;
      text-shadow: 0 0 0.6em var(--acerto-halo);
      animation: aparecer 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    .placar {
      font: 600 0.85rem/1 var(--fonte-texto);
      font-style: normal;
      font-variant-numeric: tabular-nums;
    }

    @keyframes aparecer {
      from {
        opacity: 0;
        transform: translateY(-0.8rem) scale(0.92);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .selo {
        animation: none;
      }
    }
  `,
})
export class AnuncioDoAcerto {
  protected readonly textos = inject(CONTEUDO).easterEggs;
  private readonly registro = inject(RegistroDeEasterEggs);

  /** O placar logo depois da descoberta, enquanto o anúncio está na tela. */
  protected readonly placar = signal<Placar | undefined>(undefined);

  constructor() {
    // Só as descobertas de depois que o anúncio passou a existir.
    const jaAnunciadas = this.registro.descobertas();
    let esconder: ReturnType<typeof setTimeout> | undefined;
    effect(() => {
      if (this.registro.descobertas() === jaAnunciadas) return;
      this.placar.set(this.registro.placar());
      clearTimeout(esconder);
      esconder = setTimeout(() => this.placar.set(undefined), DURACAO_DO_ANUNCIO_MS);
    });
    inject(DestroyRef).onDestroy(() => clearTimeout(esconder));
  }
}
