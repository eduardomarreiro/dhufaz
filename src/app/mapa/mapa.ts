import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { CONTEUDO } from '../conteudo/conteudo.token';

/** Um lugar do Mapa: uma seção do Perfil, com o título e o número do seu cartão. */
export interface LugarDoMapa {
  id: string;
  nome: string;
  /** O número de episódio do cartão, com dois dígitos. */
  numero: string;
  /** No desktop, a seção fica fixa na coluna lateral e não entra no acompanhamento da rolagem. */
  lateral?: boolean;
}

/** A mesma largura em que o Perfil passa a ter duas colunas (ver `perfil.css`). */
const DESKTOP = '(min-width: 64rem)';

/**
 * O que nada pode cobrir: a tela do Player, onde mora o vídeo do YouTube (ADR-0001).
 * Quem fica fixo por cima da página se esconde enquanto cruza uma delas.
 */
const NADA_POR_CIMA = '[data-nada-por-cima]';

/** A seção atual é a última cujo topo já passou desta altura da tela (em fração da altura). */
const LINHA_DE_LEITURA = 0.4;

/**
 * O Mapa do Maroto: "Juro solenemente não fazer nada de bom" o abre, "Malfeito feito"
 * o fecha. Cada seção do Perfil vira um lugar, e as pegadas da Dhu marcam a seção onde
 * ela está. No celular é uma camada que cobre a tela (um `<dialog>` modal); no desktop,
 * um painel lateral que deixa o Perfil à vista e rolando.
 */
@Component({
  selector: 'dhu-mapa',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mapa.html',
  styleUrl: './mapa.css',
  host: {
    '(document:keydown.escape)': 'fecharPeloEsc()',
  },
})
export class Mapa {
  readonly lugares = input.required<readonly LugarDoMapa[]>();

  protected readonly textos = inject(CONTEUDO).mapa;
  protected readonly aberto = signal(false);
  /** O id da seção onde a Dhu está, acompanhado pela rolagem. */
  protected readonly atual = signal<string | undefined>(undefined);
  /** O gatilho cruza a tela do Player e some, para nada ficar por cima do vídeo. */
  protected readonly sobreOVideo = signal(false);

  private readonly dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');
  private readonly gatilho = viewChild.required<ElementRef<HTMLButtonElement>>('gatilho');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      let quadro = 0;
      const acompanhar = () => {
        cancelAnimationFrame(quadro);
        quadro = requestAnimationFrame(acompanharAgora);
      };
      const acompanharAgora = () => {
        this.atual.set(this.secaoAtual());
        this.sobreOVideo.set(this.gatilhoSobreOVideo());
      };
      acompanharAgora();
      addEventListener('scroll', acompanhar, { passive: true });
      addEventListener('resize', acompanhar);
      destroyRef.onDestroy(() => {
        cancelAnimationFrame(quadro);
        removeEventListener('scroll', acompanhar);
        removeEventListener('resize', acompanhar);
      });
    });
  }

  protected abrir(): void {
    const dialogo = this.dialogo().nativeElement;
    if (dialogo.open) return;
    this.atual.set(this.secaoAtual());
    if (noDesktop()) dialogo.show();
    else dialogo.showModal();
    this.aberto.set(true);
  }

  protected fechar(): void {
    const dialogo = this.dialogo().nativeElement;
    if (dialogo.open) dialogo.close();
  }

  /**
   * No desktop o painel não é modal, então o Esc é ouvido aqui. Se outro `<dialog>` modal
   * (o visor do Mural) estiver aberto por cima, o Esc é dele.
   */
  protected fecharPeloEsc(): void {
    const outroModal = document.querySelector('dialog:modal');
    if (outroModal && outroModal !== this.dialogo().nativeElement) return;
    this.fechar();
  }

  /**
   * O `<dialog>` avisa quando fecha, seja pelo botão, seja pelo Esc. O foco volta para o
   * gatilho: o painel do desktop não é modal, e o navegador não o devolve sozinho.
   */
  protected fechou(): void {
    this.aberto.set(false);
    this.gatilho().nativeElement.focus({ preventScroll: true });
  }

  protected irPara(evento: MouseEvent, lugar: LugarDoMapa): void {
    evento.preventDefault();
    const secao = document.getElementById(lugar.id);
    if (!noDesktop()) this.fechar();
    if (!secao) return;
    const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches;
    secao.scrollIntoView({ behavior: reduzir ? 'instant' : 'smooth', block: 'start' });
  }

  private gatilhoSobreOVideo(): boolean {
    const gatilho = this.gatilho().nativeElement.getBoundingClientRect();
    return Array.from(document.querySelectorAll(NADA_POR_CIMA)).some((elemento) => {
      const tela = elemento.getBoundingClientRect();
      return (
        gatilho.left < tela.right &&
        tela.left < gatilho.right &&
        gatilho.top < tela.bottom &&
        tela.top < gatilho.bottom
      );
    });
  }

  private secaoAtual(): string | undefined {
    const desktop = noDesktop();
    const linha = innerHeight * LINHA_DE_LEITURA;
    let atual: string | undefined;
    for (const lugar of this.lugares()) {
      if (desktop && lugar.lateral) continue;
      const secao = document.getElementById(lugar.id);
      if (!secao) continue;
      // Antes da primeira seção chegar à linha, a Dhu já está nela.
      if (atual === undefined || secao.getBoundingClientRect().top <= linha) atual = lugar.id;
    }
    return atual;
  }
}

function noDesktop(): boolean {
  return matchMedia(DESKTOP).matches;
}
