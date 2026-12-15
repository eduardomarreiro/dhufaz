import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { CONTEUDO } from '../conteudo/conteudo.token';
import { Espaco, PorCima, aparicao } from '../perfil/por-cima-do-perfil';
import { Placar, RegistroDeEasterEggs } from './registro';

/** Quanto tempo o anúncio fica na tela, em milissegundos. */
const DURACAO_DO_ANUNCIO_MS = 3200;

/**
 * O Acerto de um Easter egg: um selo verde no alto da tela, "Segredo encontrado!" com o
 * placar, que some sozinho. O som vem do registro.
 *
 * Ele fica no alto, centrado, e só sai dali se a tela do Player estiver por baixo: aí vai
 * para o maior espaço livre, como as outras aparições (ADR-0001).
 */
@Component({
  selector: 'dhu-anuncio-do-acerto',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PorCima],
  template: `
    <p #faixa class="anuncio" role="status" [dhuPorCima]="anuncio">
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
      z-index: var(--camada-topo);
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

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly faixa = viewChild<ElementRef<HTMLElement>>('faixa');

  /** O placar logo depois da descoberta, enquanto o anúncio está na tela. */
  protected readonly placar = signal<Placar | undefined>(undefined);
  protected readonly anuncio = aparicao({
    duracaoMs: DURACAO_DO_ANUNCIO_MS,
    aoEsconder: () => this.placar.set(undefined),
  });

  constructor() {
    // Só as descobertas de depois que o anúncio passou a existir.
    const jaAnunciadas = this.registro.descobertas();
    effect(() => {
      if (this.registro.descobertas() === jaAnunciadas) return;
      const placar = this.registro.placar();
      untracked(() => {
        // O selo nasce escondido, onde o CSS o põe; com ele no DOM, dá para medir onde está.
        this.anuncio.esconder();
        this.placar.set(placar);
        afterNextRender(
          () => {
            const caixa = this.ondeOSeloEsta();
            if (caixa) this.anuncio.mostrar(caixa);
          },
          { injector: this.injector },
        );
      });
    });
  }

  /** A caixa do selo no alto da tela, antes de qualquer desvio. */
  private ondeOSeloEsta(): Espaco | undefined {
    const faixa = this.faixa()?.nativeElement;
    if (!faixa) return undefined;
    const topo = this.host.nativeElement.getBoundingClientRect();
    // Um pixel a mais na largura: `offsetWidth` arredonda, e o texto não pode quebrar.
    return {
      left: topo.left + faixa.offsetLeft,
      top: topo.top + faixa.offsetTop,
      width: faixa.offsetWidth + 1,
      height: faixa.offsetHeight,
    };
  }
}
