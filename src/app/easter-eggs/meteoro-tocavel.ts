import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { CONTEUDO } from '../conteudo/conteudo.token';
import { PorCima, aparicao, caixasIntocaveis, cruzam } from '../perfil/por-cima-do-perfil';
import { Sons } from '../som/sons';
import { RegistroDeEasterEggs } from './registro';

/** Quando passa o primeiro meteoro tocável, depois que a Dhu entra no Perfil. */
const PRIMEIRA_PASSAGEM_MS = 8000;
/** O intervalo entre o fim de uma passagem e o começo da próxima. */
const INTERVALO_MS = 25000;
/** Quanto ele leva para cruzar o Céu: devagar o bastante para dar tempo de tocar. */
const TRAVESSIA_MS = 3000;
/** Por quanto tempo o "faça um pedido" fica na tela. */
const PEDIDO_MS = 3500;
/** De onde para onde ele cruza, em frações da largura e da altura da tela. */
const DE = { x: 0.9, y: 0.08 };
const ATE = { x: 0.05, y: 0.32 };
/** A cauda, em rem: comprimento e inclinação (a mesma do CSS), para desviar do vídeo. */
const CAUDA_REM = 9;
const CAUDA_GRAUS = 30;
/** O tamanho reservado para o "faça um pedido", em rem. */
const PEDIDO_REM = { largura: 14, altura: 2.5 };

/**
 * O Meteoro (Luan Santana): de vez em quando, um meteoro maior que os do Céu cruza a
 * tela devagar. Tocar nele mostra "faça um pedido". É um Easter egg.
 *
 * Ele anda por quadros de animação (e não por CSS), e o toque é conferido pela posição
 * dele, num alvo de pelo menos 44 px. O meteoro nunca segura o toque: o que estiver
 * embaixo continua recebendo, então ele não atrapalha quem só queria tocar num botão.
 * Some enquanto cruza a tela do Player (ADR-0001). Com `prefers-reduced-motion`,
 * aparece parado no meio do caminho.
 */
@Component({
  selector: 'dhu-meteoro-tocavel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PorCima],
  host: {
    '(document:pointerdown)': 'tocou($event)',
  },
  template: `
    @if (passando()) {
      <span #meteoro class="meteoro" data-testid="meteoro-tocavel" aria-hidden="true"></span>
    }
    <div role="status">
      @if (pedido.lugar()) {
        <p class="pedido" [dhuPorCima]="pedido">
          {{ textos.pedido }}
        </p>
      }
    </div>
  `,
  styles: `
    .meteoro {
      position: fixed;
      top: 0;
      left: 0;
      z-index: var(--camada-meteoro);
      width: 3.5rem;
      height: 2.75rem;
      pointer-events: none;
      visibility: hidden;
      will-change: transform;
    }

    /* A cabeça brilhante, à esquerda, e a cauda, que fica para trás (para cima, à direita). */
    .meteoro::before,
    .meteoro::after {
      content: '';
      position: absolute;
      top: 50%;
      left: 0.6rem;
      border-radius: 999px;
    }

    .meteoro::before {
      z-index: 1;
      width: 0.55rem;
      height: 0.55rem;
      margin-top: -0.275rem;
      background: #fff;
      box-shadow:
        0 0 0.5rem 0.15rem #fff,
        0 0 1.4rem 0.4rem rgb(232 220 255 / 0.7);
    }

    .meteoro::after {
      width: ${CAUDA_REM}rem;
      height: 3px;
      margin-top: -1.5px;
      background: linear-gradient(to right, #fff 0%, rgb(232 220 255 / 0.55) 35%, transparent 100%);
      transform: rotate(-${CAUDA_GRAUS}deg);
      transform-origin: left center;
    }

    .pedido {
      z-index: var(--camada-meteoro);
      margin: 0;
      font-family: var(--fonte-display);
      font-style: italic;
      font-size: 1.7rem;
      line-height: 1.4;
      white-space: nowrap;
      color: #fff6e0;
      text-shadow: 0 0 0.7em rgb(255 246 224 / 0.7);
      pointer-events: none;
      animation: brilhar ${PEDIDO_MS}ms ease both;
    }

    @keyframes brilhar {
      0%,
      100% {
        opacity: 0;
      }
      10%,
      80% {
        opacity: 1;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .pedido {
        animation: none;
      }
    }
  `,
})
export class MeteoroTocavel {
  protected readonly textos = inject(CONTEUDO).easterEggs.meteoro;
  private readonly registro = inject(RegistroDeEasterEggs);
  private readonly sons = inject(Sons);
  private readonly meteoro = viewChild<ElementRef<HTMLElement>>('meteoro');

  protected readonly passando = signal(false);
  /** O "faça um pedido": onde o meteoro foi tocado, ou fora do vídeo se ele estiver ali. */
  protected readonly pedido = aparicao({ duracaoMs: PEDIDO_MS });

  private proximaPassagem?: ReturnType<typeof setTimeout>;
  private quadro = 0;
  private inicio?: number;
  private ouvindoTravessia = false;
  private atualizarCaixas = true;
  private atualizarDimensoes = true;
  private ultimaVisibilidade = '';
  private cache?: {
    rem: number;
    largura: number;
    altura: number;
    parado: boolean;
    larguraTela: number;
    alturaTela: number;
    caixasVideo: DOMRect[];
  };
  private readonly aoRolar = () => {
    this.atualizarCaixas = true;
  };
  private readonly aoRedimensionar = () => {
    this.atualizarDimensoes = true;
    this.atualizarCaixas = true;
  };

  constructor() {
    afterNextRender(() => this.agendar(PRIMEIRA_PASSAGEM_MS));
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.proximaPassagem);
      cancelAnimationFrame(this.quadro);
      this.pararDeOuvirTravessia();
    });
  }

  /** Um toque em qualquer lugar: vale se cair dentro do meteoro, enquanto ele está à vista. */
  protected tocou(evento: PointerEvent): void {
    const meteoro = this.meteoro()?.nativeElement;
    if (!evento.isPrimary || !meteoro || meteoro.style.visibility !== 'visible') return;
    const caixa = meteoro.getBoundingClientRect();
    const { clientX: x, clientY: y } = evento;
    if (x < caixa.left || x > caixa.right || y < caixa.top || y > caixa.bottom) return;
    this.pedir(caixa);
  }

  private pedir(caixa: DOMRect): void {
    this.sons.clicar();
    this.terminar();
    const rem = tamanhoDoRem();
    const altura = PEDIDO_REM.altura * rem;
    this.pedido.mostrar({
      left: caixa.left,
      top: caixa.top + caixa.height / 2 - altura / 2,
      width: PEDIDO_REM.largura * rem,
      height: altura,
    });
    this.registro.encontrar('meteoro');
  }

  private agendar(espera: number): void {
    clearTimeout(this.proximaPassagem);
    this.proximaPassagem = setTimeout(() => this.cruzar(), espera);
  }

  private cruzar(): void {
    this.inicio = undefined;
    this.atualizarDimensoes = true;
    this.atualizarCaixas = true;
    this.ultimaVisibilidade = '';
    this.cache = undefined;
    this.passando.set(true);
    this.ouvirTravessia();
    this.quadro = requestAnimationFrame((instante) => this.andar(instante));
  }

  private ouvirTravessia(): void {
    if (this.ouvindoTravessia) return;
    this.ouvindoTravessia = true;
    addEventListener('scroll', this.aoRolar, { passive: true });
    addEventListener('resize', this.aoRedimensionar, { passive: true });
  }

  private pararDeOuvirTravessia(): void {
    if (!this.ouvindoTravessia) return;
    this.ouvindoTravessia = false;
    removeEventListener('scroll', this.aoRolar);
    removeEventListener('resize', this.aoRedimensionar);
  }

  private andar(instante: number): void {
    this.inicio ??= instante;
    const progresso = (instante - this.inicio) / TRAVESSIA_MS;
    if (progresso >= 1) {
      this.terminar();
      return;
    }
    this.posicionar(progresso);
    this.quadro = requestAnimationFrame((proximo) => this.andar(proximo));
  }

  private posicionar(progresso: number): void {
    const meteoro = this.meteoro()?.nativeElement;
    if (!meteoro) return;

    if (!this.cache || this.atualizarDimensoes) {
      this.cache = {
        rem: tamanhoDoRem(),
        largura: meteoro.offsetWidth,
        altura: meteoro.offsetHeight,
        parado: matchMedia('(prefers-reduced-motion: reduce)').matches,
        larguraTela: innerWidth,
        alturaTela: innerHeight,
        caixasVideo: caixasIntocaveis(),
      };
      this.atualizarDimensoes = false;
      this.atualizarCaixas = false;
    } else if (this.atualizarCaixas) {
      this.cache.caixasVideo = caixasIntocaveis();
      this.atualizarCaixas = false;
    }

    const { rem, largura, altura, parado, larguraTela, alturaTela, caixasVideo } = this.cache;
    const p = parado ? 0.5 : progresso;
    const x = (DE.x + (ATE.x - DE.x) * p) * larguraTela;
    const y = (DE.y + (ATE.y - DE.y) * p) * alturaTela;
    meteoro.style.transform = `translate3d(${x}px, ${y}px, 0)`;

    // A cabeça e a cauda inteira, que sobe para a direita.
    const cauda = CAUDA_REM * rem;
    const radianos = (CAUDA_GRAUS * Math.PI) / 180;
    const meio = y + altura / 2;
    const caixa = {
      left: x,
      top: Math.min(y, meio - cauda * Math.sin(radianos)),
      right: x + Math.max(largura, cauda * Math.cos(radianos) + 10),
      bottom: y + altura,
    };
    const visibilidade = caixasVideo.some((tela) => cruzam(caixa, tela)) ? 'hidden' : 'visible';
    if (visibilidade !== this.ultimaVisibilidade) {
      this.ultimaVisibilidade = visibilidade;
      meteoro.style.visibility = visibilidade;
    }
  }

  /** Fim da passagem, tocado ou não: o próximo vem depois do intervalo. */
  private terminar(): void {
    cancelAnimationFrame(this.quadro);
    this.pararDeOuvirTravessia();
    this.cache = undefined;
    this.passando.set(false);
    this.agendar(INTERVALO_MS);
  }
}

function tamanhoDoRem(): number {
  return parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
}
