import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
} from '@angular/core';

/** Fração da rolagem em que a noite fica completa; daí para baixo o Céu é só noite. */
const NOITE_COMPLETA_EM = 0.6;

/**
 * O fundo do Perfil: um crepúsculo roxo, malva e âmbar no topo que escurece até a
 * noite estrelada conforme a rolagem, com meteoros cruzando de vez em quando.
 *
 * É uma camada fixa do tamanho da tela. A rolagem só muda a propriedade `--noite`
 * (de 0 a 1), que mexe em opacidades: nada de repintar o Céu a cada quadro.
 */
@Component({
  selector: 'dhu-ceu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
  template: `
    <div class="crepusculo"></div>
    <div class="noite">
      <div class="estrelas"></div>
      <div class="estrelas cintilantes"></div>
      <div class="meteoros">
        <span class="meteoro" data-testid="meteoro"></span>
        <span class="meteoro" data-testid="meteoro"></span>
        <span class="meteoro" data-testid="meteoro"></span>
      </div>
    </div>
  `,
  styles: `
    :host {
      --noite: 0;

      position: fixed;
      top: 0;
      left: 0;
      z-index: -1;
      width: 100%;
      height: 100lvh;
      overflow: hidden;
      pointer-events: none;
      background: linear-gradient(to bottom, var(--noite-1) 0%, var(--noite-0) 100%);
    }

    .crepusculo,
    .noite,
    .estrelas,
    .meteoros {
      position: absolute;
      inset: 0;
    }

    /*
     * As duas camadas que a rolagem mexe ficam em camadas próprias do compositor:
     * mudar a opacidade delas não repinta os gradientes nem as estrelas.
     */
    .crepusculo,
    .noite {
      will-change: opacity;
    }

    .crepusculo {
      opacity: calc(1 - var(--noite));
      background:
        radial-gradient(
          120% 45% at 50% 108%,
          color-mix(in srgb, var(--crepusculo-ambar) 85%, transparent) 0%,
          transparent 70%
        ),
        linear-gradient(
          to bottom,
          var(--noite-2) 0%,
          var(--crepusculo-roxo) 32%,
          var(--crepusculo-malva) 72%,
          var(--crepusculo-ambar) 100%
        );
    }

    .noite {
      opacity: var(--noite);
    }

    /* Malhas de pontos com tamanhos primos, para o padrão não se repetir à vista. */
    .estrelas {
      background-image:
        radial-gradient(1.2px 1.2px at 23px 41px, #fff 50%, transparent 100%),
        radial-gradient(1px 1px at 131px 97px, rgb(255 255 255 / 0.8) 50%, transparent 100%),
        radial-gradient(1.6px 1.6px at 71px 163px, #f4ecff 50%, transparent 100%),
        radial-gradient(1px 1px at 199px 13px, rgb(255 255 255 / 0.7) 50%, transparent 100%),
        radial-gradient(1px 1px at 89px 211px, rgb(255 255 255 / 0.55) 50%, transparent 100%),
        radial-gradient(1.3px 1.3px at 163px 137px, #fff6e0 50%, transparent 100%);
      background-size:
        173px 191px,
        241px 227px,
        317px 293px,
        229px 179px,
        263px 239px,
        347px 331px;
    }

    .cintilantes {
      background-image:
        radial-gradient(1.8px 1.8px at 57px 89px, #fff 50%, transparent 100%),
        radial-gradient(1.4px 1.4px at 211px 251px, #e8dcff 50%, transparent 100%);
      background-size:
        283px 307px,
        389px 353px;
    }

    .meteoro {
      position: absolute;
      width: 7rem;
      height: 2px;
      border-radius: 999px;
      background: linear-gradient(to left, #fff 0%, rgb(232 220 255 / 0.6) 30%, transparent 100%);
      opacity: 0;
    }

    .meteoro:nth-child(1) {
      top: 12%;
      left: 78%;
      --duracao: 13s;
      --atraso: 2s;
    }

    .meteoro:nth-child(2) {
      top: 4%;
      left: 46%;
      --duracao: 19s;
      --atraso: 9s;
    }

    .meteoro:nth-child(3) {
      top: 30%;
      left: 96%;
      --duracao: 29s;
      --atraso: 17s;
    }

    @media (prefers-reduced-motion: no-preference) {
      .cintilantes {
        will-change: opacity;
        animation: cintilar 5s ease-in-out infinite alternate;
      }

      .meteoro {
        animation: cruzar var(--duracao) linear var(--atraso) infinite;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .meteoros {
        display: none;
      }
    }

    @keyframes cintilar {
      from {
        opacity: 0.25;
      }
      to {
        opacity: 1;
      }
    }

    /* Cruza em menos de um segundo e some pelo resto do ciclo: só "de vez em quando". */
    @keyframes cruzar {
      0% {
        opacity: 0;
        transform: rotate(-32deg) translateX(0);
      }
      0.6% {
        opacity: 1;
      }
      4% {
        opacity: 0;
        transform: rotate(-32deg) translateX(-55vmax);
      }
      100% {
        opacity: 0;
        transform: rotate(-32deg) translateX(-55vmax);
      }
    }
  `,
})
export class Ceu {
  constructor() {
    const ceu = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      let pedido = 0;
      const atualizar = () => {
        pedido = 0;
        ceu.style.setProperty('--noite', String(noiteNaRolagem()));
      };
      const agendar = () => {
        pedido ||= requestAnimationFrame(atualizar);
      };

      atualizar();
      addEventListener('scroll', agendar, { passive: true });
      addEventListener('resize', agendar, { passive: true });
      destroyRef.onDestroy(() => {
        cancelAnimationFrame(pedido);
        removeEventListener('scroll', agendar);
        removeEventListener('resize', agendar);
      });
    });
  }
}

/** Quanto de noite há no Céu (0 a 1) para a rolagem atual da página. */
function noiteNaRolagem(): number {
  const rolavel = document.documentElement.scrollHeight - innerHeight;
  if (rolavel <= 0) return 0;
  const progresso = scrollY / rolavel;
  return Math.min(1, Math.max(0, progresso / NOITE_COMPLETA_EM));
}
