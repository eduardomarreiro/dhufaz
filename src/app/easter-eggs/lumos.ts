import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { CONTEUDO } from '../conteudo/conteudo.token';
import {
  Caixa,
  PorCima,
  aparicao,
  caixasIntocaveis,
  espaco,
  sobreOVideo,
} from '../perfil/por-cima-do-perfil';
import {
  TamanhoMinimo,
  inflarCaixa,
  ordenarRegioesNoCeu,
  regioesLivresNoCeu,
} from './espaco-no-ceu';
import { RegistroDeEasterEggs } from './registro';

/** Quanto o dedo pode escorregar, em px, sem desistir do toque longo. */
const TOLERANCIA_PX = 12;
/** O raio da luz da varinha, em px. */
const RAIO_DA_LUZ_PX = 110;
/** Folga visual em volta dos conteúdos, controles e vídeo para o texto respirar no Céu. */
const FOLGA_PX = 10;
/** Menor janela de Céu considerada viável para abrigar a frase. */
const MINIMO_NO_CEU: TamanhoMinimo = { largura: 220, altura: 56 };
/** Onde o dedo encosta "no Céu": no fundo do Perfil, fora de qualquer cartão ou botão. */
const CEU =
  'html, body, dhu-perfil, dhu-conteudo-do-perfil, main.perfil, section.secao, dhu-creditos';
/** Seletores do conteúdo principal que a frase não deve cobrir sem abrir o Céu. */
const SELETORES_DE_CONTEUDO = [
  'main.perfil section.secao > :not(dhu-creditos)',
  'main.perfil dhu-creditos > *',
  'main.perfil dhu-regras .adesivo',
  'main.perfil dhu-quem-sou-eu .amostra',
].join(', ');
/** Seletores de controles fixos e overlays de Easter eggs que nunca devem ser cobertos. */
const SELETORES_FIXOS_VISIVEIS = [
  'dhu-botao-de-som button',
  'dhu-mapa .gatilho:not(.escondido)',
  'dhu-mapa dialog[open]',
  'dhu-anuncio-do-acerto .selo',
  'dhu-meteoro-tocavel .pedido',
  'dhu-muitas-horas-depois .cartao',
].join(', ');

interface Luz {
  x: number;
  y: number;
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
  imports: [PorCima],
  host: {
    '(document:pointerdown)': 'encostar($event)',
    '(document:pointermove)': 'mover($event)',
    '(document:pointerup)': 'soltar($event)',
    '(document:pointercancel)': 'soltar($event)',
    '(document:contextmenu)': 'semMenu($event)',
  },
  template: `
    <div #areaSegura class="area-segura" aria-hidden="true"></div>
    @if (luz(); as luz) {
      @if (!luzSobreOVideo()) {
        <div class="luz" [style.left.px]="luz.x" [style.top.px]="luz.y"></div>
      }
    }
    <div role="status">
      @if (acesa()) {
        <div class="revelacao" [class.visivel]="!!revelacao.lugar()" [dhuPorCima]="revelacao">
          <div #caixaDoTexto class="texto">
            <p class="frase">{{ conteudo.frase }}</p>
            @if (conteudo.provisorio) {
              <p class="provisorio">{{ conteudo.provisorio }}</p>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    .area-segura {
      position: fixed;
      top: calc(env(safe-area-inset-top, 0px) + 0.75rem);
      right: calc(env(safe-area-inset-right, 0px) + 0.75rem);
      bottom: calc(env(safe-area-inset-bottom, 0px) + 0.75rem);
      left: calc(env(safe-area-inset-left, 0px) + 0.75rem);
      pointer-events: none;
      visibility: hidden;
    }

    .luz {
      position: fixed;
      z-index: var(--camada-lumos);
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
      top: 0;
      left: 0;
      z-index: var(--camada-lumos);
      display: grid;
      place-content: center;
      text-align: center;
      pointer-events: none;
      visibility: hidden;
    }

    .revelacao.visivel {
      visibility: visible;
      animation: acender 0.6s ease-out both;
    }

    .texto {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
      padding: 0.25rem 0.75rem;
      max-width: 100%;
      box-sizing: border-box;
    }

    .frase {
      max-width: min(100%, 22rem);
      margin: 0;
      font-family: var(--fonte-display);
      font-style: italic;
      font-size: clamp(1.5rem, 6.2vw, 2.25rem);
      line-height: 1.15;
      overflow-wrap: break-word;
      color: #f4f8ff;
      text-shadow:
        0 0 0.5em rgb(200 225 255 / 0.9),
        0 0 1.6em rgb(150 190 255 / 0.6);
    }

    .provisorio {
      max-width: min(100%, 26rem);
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
      .revelacao.visivel {
        animation: none;
      }
    }
  `,
})
export class Lumos {
  readonly ceuAberto = output<boolean>();

  protected readonly conteudo = inject(CONTEUDO).easterEggs.lumos;
  private readonly registro = inject(RegistroDeEasterEggs);
  private readonly injector = inject(Injector);
  private readonly areaSegura = viewChild<ElementRef<HTMLElement>>('areaSegura');
  private readonly caixaDoTexto = viewChild<ElementRef<HTMLElement>>('caixaDoTexto');

  protected readonly luz = signal<Luz | undefined>(undefined);
  protected readonly acesa = signal(false);
  /** A luz em volta do dedo se apaga se fosse cobrir o vídeo do Player (ADR-0001). */
  protected readonly luzSobreOVideo = sobreOVideo(
    () => {
      const luz = this.luz();
      return luz && caixaDaLuz(luz);
    },
    () => this.luz() !== undefined,
  );
  /** A frase, posicionada numa faixa livre do Céu enquanto a varinha está acesa. */
  protected readonly revelacao = aparicao();

  private toque?: { ponteiro: number; x: number; y: number };
  private esperando?: ReturnType<typeof setTimeout>;
  private quadroReposicao = 0;
  private ouvindoViewport = false;
  private ceuEstaAberto = false;
  private readonly aoMudarViewport = () => this.agendarReposicionamento();

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.esperando);
      this.pararDeOuvirViewport();
      this.definirCeuAberto(false);
    });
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
      this.luz.set({ x: evento.clientX, y: evento.clientY });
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

  private acender(x: number, y: number): void {
    const vaiAnunciar = !this.registro.encontrados().has('lumos');
    this.luz.set({ x, y });
    this.revelacao.esconder();
    this.acesa.set(true);
    this.registro.encontrar('lumos');
    this.ouvirViewport();
    afterNextRender(() => this.posicionar(vaiAnunciar), { injector: this.injector });
  }

  /** Nox: o dedo saiu ou escorregou. */
  private desistir(): void {
    clearTimeout(this.esperando);
    this.pararDeOuvirViewport();
    this.toque = undefined;
    this.luz.set(undefined);
    this.acesa.set(false);
    this.revelacao.esconder();
    this.definirCeuAberto(false);
  }

  private posicionar(reservarAnuncio = false): void {
    if (!this.acesa()) return;

    const tela = this.areaDaTela();
    const ocupadosFixos = this.coletarOcupadosFixos(tela, reservarAnuncio);
    const ocupadosDeConteudo = this.coletarOcupadosDeConteudo(tela);

    const livres = ordenarRegioesNoCeu(
      regioesLivresNoCeu(tela, [...ocupadosDeConteudo, ...ocupadosFixos], MINIMO_NO_CEU),
      this.luz(),
    );
    const natural = livres.find((regiao) => this.cabeNaRegiao(regiao));
    if (natural) {
      this.definirCeuAberto(false);
      this.revelacao.mostrar(espaco(natural));
      return;
    }

    // Nenhum pedaço natural de Céu comporta a frase: abre o Céu escondendo o conteúdo.
    this.definirCeuAberto(true);
    const livresAbertos = ordenarRegioesNoCeu(
      regioesLivresNoCeu(tela, ocupadosFixos, MINIMO_NO_CEU),
    );
    const aberta = livresAbertos.find((regiao) => this.cabeNaRegiao(regiao)) ?? livresAbertos[0];
    if (aberta) {
      this.revelacao.mostrar(espaco(aberta));
    } else {
      this.revelacao.mostrar();
    }
  }

  private areaDaTela(): Caixa {
    const retangulo = this.areaSegura()?.nativeElement.getBoundingClientRect();
    if (retangulo && retangulo.width > 0 && retangulo.height > 0) {
      return {
        left: retangulo.left,
        top: retangulo.top,
        right: retangulo.right,
        bottom: retangulo.bottom,
      };
    }
    return {
      left: 12,
      top: 12,
      right: Math.max(12, innerWidth - 12),
      bottom: Math.max(12, innerHeight - 12),
    };
  }

  private coletarOcupadosFixos(tela: Caixa, reservarAnuncio: boolean): Caixa[] {
    const ocupados: Caixa[] = caixasIntocaveis()
      .filter((caixa) => caixa.right > caixa.left && caixa.bottom > caixa.top)
      .map((caixa) => inflarCaixa(caixa, FOLGA_PX));

    let viuSelo = false;
    for (const elemento of document.querySelectorAll(SELETORES_FIXOS_VISIVEIS)) {
      const caixa = caixaVisivel(elemento, true);
      if (!caixa) continue;
      if (elemento.matches('dhu-anuncio-do-acerto .selo')) viuSelo = true;
      ocupados.push(inflarCaixa(caixa, FOLGA_PX));
    }

    if (reservarAnuncio && !viuSelo) {
      const larguraPrevista = Math.min(320, Math.max(0, tela.right - tela.left));
      const centro = (tela.left + tela.right) / 2;
      const topo = Math.max(12, tela.top);
      ocupados.push(
        inflarCaixa(
          {
            left: centro - larguraPrevista / 2,
            top: topo,
            right: centro + larguraPrevista / 2,
            bottom: topo + 64,
          },
          FOLGA_PX,
        ),
      );
    }

    return ocupados;
  }

  private coletarOcupadosDeConteudo(tela: Caixa): Caixa[] {
    const ocupados: Caixa[] = [];
    for (const elemento of document.querySelectorAll(SELETORES_DE_CONTEUDO)) {
      const caixa = caixaVisivel(elemento, false);
      if (!caixa) continue;
      if (
        caixa.left >= tela.right ||
        caixa.right <= tela.left ||
        caixa.top >= tela.bottom ||
        caixa.bottom <= tela.top
      ) {
        continue;
      }
      ocupados.push(inflarCaixa(caixa, FOLGA_PX));
    }
    return ocupados;
  }

  private cabeNaRegiao(regiao: Caixa): boolean {
    const elemento = this.caixaDoTexto()?.nativeElement;
    if (!elemento) return false;

    const larguraDisponivel = Math.floor(regiao.right - regiao.left);
    const alturaDisponivel = regiao.bottom - regiao.top;
    if (larguraDisponivel <= 0 || alturaDisponivel <= 0) return false;

    const larguraAnterior = elemento.style.width;
    elemento.style.width = `${larguraDisponivel}px`;
    try {
      const retangulo = elemento.getBoundingClientRect();
      const larguraMedida = Math.max(elemento.scrollWidth, retangulo.width);
      const alturaMedida = Math.max(elemento.scrollHeight, retangulo.height);
      return larguraMedida <= larguraDisponivel + 1 && alturaMedida <= alturaDisponivel + 1;
    } finally {
      elemento.style.width = larguraAnterior;
    }
  }

  private definirCeuAberto(aberto: boolean): void {
    if (this.ceuEstaAberto === aberto) return;
    this.ceuEstaAberto = aberto;
    this.ceuAberto.emit(aberto);
  }

  private ouvirViewport(): void {
    if (this.ouvindoViewport) return;
    this.ouvindoViewport = true;
    addEventListener('scroll', this.aoMudarViewport, { capture: true, passive: true });
    addEventListener('resize', this.aoMudarViewport, { passive: true });
  }

  private pararDeOuvirViewport(): void {
    if (this.quadroReposicao) {
      cancelAnimationFrame(this.quadroReposicao);
      this.quadroReposicao = 0;
    }
    if (!this.ouvindoViewport) return;
    this.ouvindoViewport = false;
    removeEventListener('scroll', this.aoMudarViewport, { capture: true });
    removeEventListener('resize', this.aoMudarViewport);
  }

  private agendarReposicionamento(): void {
    if (!this.acesa() || this.quadroReposicao) return;
    this.quadroReposicao = requestAnimationFrame(() => {
      this.quadroReposicao = 0;
      this.posicionar(false);
    });
  }
}

function caixaVisivel(elemento: Element, exigirOpacidade: boolean): Caixa | undefined {
  const estilo = getComputedStyle(elemento);
  if (estilo.display === 'none' || estilo.visibility === 'hidden') return undefined;
  if (exigirOpacidade && parseFloat(estilo.opacity) === 0) return undefined;
  const retangulo = elemento.getBoundingClientRect();
  if (retangulo.width <= 0 || retangulo.height <= 0) return undefined;
  return {
    left: retangulo.left,
    top: retangulo.top,
    right: retangulo.right,
    bottom: retangulo.bottom,
  };
}

function caixaDaLuz({ x, y }: Luz) {
  return {
    left: x - RAIO_DA_LUZ_PX,
    top: y - RAIO_DA_LUZ_PX,
    right: x + RAIO_DA_LUZ_PX,
    bottom: y + RAIO_DA_LUZ_PX,
  };
}
