import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { CONTEUDO } from '../conteudo/conteudo.token';
import { Espaco, cobreOQueNadaPodeCobrir, maiorEspacoLivre } from '../perfil/nada-por-cima';
import { RegistroDeEasterEggs } from './registro';

/** Quanto o dedo pode escorregar, em px, sem desistir do toque longo. */
const TOLERANCIA_PX = 12;
/** O raio da luz da varinha, em px. */
const RAIO_DA_LUZ_PX = 110;
/** Onde o dedo encosta "no Céu": no fundo do Perfil, fora de qualquer cartão ou botão. */
const CEU = 'html, body, dhu-perfil, main.perfil, section.secao';

interface Luz {
  x: number;
  y: number;
  /** A luz em volta do dedo se apaga se fosse cobrir o vídeo do Player (ADR-0001). */
  visivel: boolean;
}

/**
 * Lumos (Harry Potter): segurar o dedo no Céu (ou o clique, no desktop) por um momento
 * acende uma luz de varinha e revela uma frase escondida do Autor. Soltar apaga. É um
 * Easter egg.
 *
 * O Céu ocupa a tela inteira atrás do Perfil, então qualquer pedaço dele à vista é alvo
 * do toque. A frase aparece no maior espaço livre da tela, fora do vídeo do Player.
 */
@Component({
  selector: 'dhu-lumos',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:pointerdown)': 'encostar($event)',
    '(document:pointermove)': 'mover($event)',
    '(document:pointerup)': 'soltar($event)',
    '(document:pointercancel)': 'soltar($event)',
    '(document:contextmenu)': 'semMenu($event)',
    '(window:scroll)': 'reposicionar()',
    '(window:resize)': 'reposicionar()',
  },
  template: `
    @if (luz(); as luz) {
      @if (luz.visivel) {
        <div class="luz" [style.left.px]="luz.x" [style.top.px]="luz.y"></div>
      }
    }
    <div role="status">
      @if (espaco(); as espaco) {
        <div
          class="revelacao"
          [style.left.px]="espaco.left"
          [style.top.px]="espaco.top"
          [style.width.px]="espaco.width"
          [style.height.px]="espaco.height"
        >
          <p class="frase">{{ conteudo.frase }}</p>
          @if (conteudo.provisorio) {
            <p class="provisorio">{{ conteudo.provisorio }}</p>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .luz {
      position: fixed;
      z-index: 14;
      width: ${RAIO_DA_LUZ_PX * 2}px;
      height: ${RAIO_DA_LUZ_PX * 2}px;
      margin: -${RAIO_DA_LUZ_PX}px 0 0 -${RAIO_DA_LUZ_PX}px;
      border-radius: 50%;
      background: radial-gradient(
        circle,
        rgb(255 255 255 / 0.95) 0 4%,
        rgb(220 236 255 / 0.55) 14%,
        rgb(190 210 255 / 0.18) 45%,
        transparent 70%
      );
      mix-blend-mode: screen;
      pointer-events: none;
      animation: acender 0.4s ease-out both;
    }

    .revelacao {
      position: fixed;
      z-index: 14;
      display: grid;
      place-content: center;
      gap: 0.8rem;
      padding: 2rem;
      text-align: center;
      pointer-events: none;
      animation: acender 0.6s ease-out both;
    }

    .frase {
      max-width: 22rem;
      margin: 0;
      font-family: var(--fonte-display);
      font-style: italic;
      font-size: clamp(1.7rem, 7vw, 2.4rem);
      line-height: 1.15;
      color: #f4f8ff;
      text-shadow:
        0 0 0.5em rgb(200 225 255 / 0.9),
        0 0 1.6em rgb(150 190 255 / 0.6);
    }

    .provisorio {
      justify-self: center;
      margin: 0;
      padding: 0.3rem 0.7rem;
      border-radius: 0.3rem;
      background: var(--alerta);
      color: var(--noite-0);
      font: 600 0.75rem/1.2 var(--fonte-texto);
    }

    @keyframes acender {
      from {
        opacity: 0;
        transform: scale(0.85);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .luz,
      .revelacao {
        animation: none;
      }
    }
  `,
})
export class Lumos {
  protected readonly conteudo = inject(CONTEUDO).easterEggs.lumos;
  private readonly registro = inject(RegistroDeEasterEggs);

  protected readonly luz = signal<Luz | undefined>(undefined);
  /** Onde a frase aparece, enquanto a varinha está acesa. */
  protected readonly espaco = signal<Espaco | undefined>(undefined);

  private toque?: { ponteiro: number; x: number; y: number };
  private esperando?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.esperando));
  }

  protected encostar(evento: PointerEvent): void {
    if (!evento.isPrimary || evento.button !== 0) return;
    if (!(evento.target instanceof Element) || !evento.target.matches(CEU)) return;
    const toque = { ponteiro: evento.pointerId, x: evento.clientX, y: evento.clientY };
    this.toque = toque;
    clearTimeout(this.esperando);
    this.esperando = setTimeout(
      () => this.acender(toque.x, toque.y),
      this.conteudo.toqueLongo * 1000,
    );
  }

  protected mover(evento: PointerEvent): void {
    const toque = this.toque;
    if (toque?.ponteiro !== evento.pointerId) return;
    if (this.luz()) {
      this.luz.set(luzEm(evento.clientX, evento.clientY));
    } else if (Math.hypot(evento.clientX - toque.x, evento.clientY - toque.y) > TOLERANCIA_PX) {
      this.desistir();
    }
  }

  protected soltar(evento: PointerEvent): void {
    if (this.toque?.ponteiro !== evento.pointerId) return;
    this.desistir();
  }

  /** O toque longo no celular não abre o menu do navegador enquanto a varinha está acesa. */
  protected semMenu(evento: Event): void {
    if (this.toque) evento.preventDefault();
  }

  /** Se a página rolar com a varinha acesa, a frase continua fora do vídeo. */
  protected reposicionar(): void {
    if (this.espaco()) this.espaco.set(maiorEspacoLivre());
  }

  private acender(x: number, y: number): void {
    this.luz.set(luzEm(x, y));
    this.espaco.set(maiorEspacoLivre());
    this.registro.encontrar('lumos');
  }

  /** Nox: o dedo saiu ou escorregou. */
  private desistir(): void {
    clearTimeout(this.esperando);
    this.toque = undefined;
    this.luz.set(undefined);
    this.espaco.set(undefined);
  }
}

function luzEm(x: number, y: number): Luz {
  const caixa = {
    left: x - RAIO_DA_LUZ_PX,
    top: y - RAIO_DA_LUZ_PX,
    right: x + RAIO_DA_LUZ_PX,
    bottom: y + RAIO_DA_LUZ_PX,
  };
  return { x, y, visivel: !cobreOQueNadaPodeCobrir(caixa) };
}
