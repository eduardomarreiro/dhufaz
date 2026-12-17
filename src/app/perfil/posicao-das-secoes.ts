import { Injectable, signal } from '@angular/core';

/** A mesma largura em que o Perfil passa a ter duas colunas (ver `perfil.css`). */
const DESKTOP = '(min-width: 64rem)';

/** A seção atual é a última cujo topo já passou desta altura da tela (em fração da altura). */
const LINHA_DE_LEITURA = 0.4;

let consultaDesktop: MediaQueryList | undefined;

export function noDesktop(): boolean {
  if (typeof matchMedia === 'undefined') return false;
  consultaDesktop ??= matchMedia(DESKTOP);
  return consultaDesktop.matches;
}

/** O que a posição precisa saber de uma seção para encontrá-la na tela. */
export interface SecaoNaTela {
  id: string;
  /** Na ordem em que a Dhu encontra as seções rolando a página. */
  posicao: number;
  /** No desktop, a seção fica fixa na coluna lateral e não entra no acompanhamento da rolagem. */
  lateral?: boolean;
}

/**
 * Onde cada seção do Perfil está na tela: em qual a Dhu está agora e como rolar até
 * uma. Fica separada do registro das seções para o Mapa poder usá-la sem importar os
 * componentes de todas elas.
 */
@Injectable({ providedIn: 'root' })
export class PosicaoDasSecoes {
  private readonly secaoAtual = signal<string | undefined>(undefined);
  /** O id da seção onde a Dhu está, acompanhado pela rolagem. */
  readonly atual = this.secaoAtual.asReadonly();

  private readonly secoes: { secao: SecaoNaTela; elemento: HTMLElement }[] = [];
  private quadro = 0;
  private readonly acompanhar = () => {
    if (this.quadro) return;
    this.quadro = requestAnimationFrame(() => {
      this.quadro = 0;
      this.conferir();
    });
  };

  /** Chamado depois da renderização (o DOM só existe no navegador). Devolve como desfazer. */
  registrar(secao: SecaoNaTela, elemento: HTMLElement): () => void {
    const entrada = { secao, elemento };
    this.secoes.push(entrada);
    this.secoes.sort((a, b) => a.secao.posicao - b.secao.posicao);
    if (this.secoes.length === 1) {
      addEventListener('scroll', this.acompanhar, { passive: true });
      addEventListener('resize', this.acompanhar);
    }
    this.conferir();
    return () => {
      this.secoes.splice(this.secoes.indexOf(entrada), 1);
      if (this.secoes.length === 0) {
        cancelAnimationFrame(this.quadro);
        this.quadro = 0;
        removeEventListener('scroll', this.acompanhar);
        removeEventListener('resize', this.acompanhar);
        this.secaoAtual.set(undefined);
      } else {
        this.conferir();
      }
    };
  }

  /** Relê a tela e atualiza `atual`. */
  conferir(): void {
    const desktop = noDesktop();
    const linha = innerHeight * LINHA_DE_LEITURA;
    let atual: string | undefined;
    for (const { secao, elemento } of this.secoes) {
      if (desktop && secao.lateral) continue;
      // Antes da primeira seção chegar à linha, a Dhu já está nela.
      if (atual === undefined || elemento.getBoundingClientRect().top <= linha) atual = secao.id;
    }
    this.secaoAtual.set(atual);
  }

  irPara(id: string): void {
    const entrada = this.secoes.find(({ secao }) => secao.id === id);
    if (!entrada) return;
    const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches;
    entrada.elemento.scrollIntoView({ behavior: reduzir ? 'instant' : 'smooth', block: 'start' });
  }
}
