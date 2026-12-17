import {
  DestroyRef,
  Directive,
  Signal,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';

/**
 * A regra do ADR-0001 num lugar só: nada fica por cima da tela do Player, onde mora o
 * vídeo do YouTube (ela leva `data-nada-por-cima`). Tudo que aparece fixo sobre o Perfil
 * (Easter eggs, anúncio do Acerto, gatilho do Mapa) entra por aqui e não precisa saber
 * onde o vídeo está, nem ouvir a rolagem, nem ter relógio próprio para sumir.
 *
 * Há dois jeitos de respeitar a regra:
 * - `aparicao`: algo que aparece por um tempo e, se o vídeo estiver no caminho, vai para o
 *   maior espaço livre da tela. O elemento ganha o lugar com a diretiva `dhuPorCima`.
 * - `sobreOVideo` e `cobreOVideo`: algo que continua onde está e só some enquanto cruza o
 *   vídeo (a luz do Lumos, o gatilho do Mapa, o meteoro andando).
 *
 * A ordem das camadas fica em `styles.css` (`--camada-*`), também num lugar só.
 */
const NADA_POR_CIMA = '[data-nada-por-cima]';

/** Despachante único de scroll/resize com coalescência por rAF e cache de caixas por quadro. */
const ouvintes = new Set<() => void>();
let quadroDespacho = 0;
let ouvindoPagina = false;
let caixasDoQuadro: DOMRect[] | undefined;

function despachar(): void {
  quadroDespacho = 0;
  caixasDoQuadro = lerCaixasIntocaveis();
  try {
    for (const acao of ouvintes) acao();
  } finally {
    caixasDoQuadro = undefined;
  }
}

function agendarDespacho(): void {
  quadroDespacho ||= requestAnimationFrame(despachar);
}

function inscrever(acao: () => void): () => void {
  ouvintes.add(acao);
  if (!ouvindoPagina) {
    ouvindoPagina = true;
    addEventListener('scroll', agendarDespacho, { passive: true });
    addEventListener('resize', agendarDespacho, { passive: true });
  }
  return () => {
    ouvintes.delete(acao);
    if (ouvintes.size === 0 && ouvindoPagina) {
      ouvindoPagina = false;
      cancelAnimationFrame(quadroDespacho);
      quadroDespacho = 0;
      removeEventListener('scroll', agendarDespacho);
      removeEventListener('resize', agendarDespacho);
    }
  };
}

export interface Caixa {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Um pedaço da tela, em px a partir do canto de cima à esquerda. */
export interface Espaco {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface Aparicao {
  /** Onde a aparição está agora; vazio enquanto ela não está na tela. */
  readonly lugar: Signal<Espaco | undefined>;
  /**
   * Põe a aparição na tela. Com `preferida`, fica nessa caixa enquanto não cobrir o vídeo
   * e, quando cobrir, vai para o centro do maior espaço livre. Sem ela, ocupa o maior
   * espaço livre. Se houver duração, some sozinha depois dela.
   */
  mostrar(preferida?: Espaco): void;
  /** Tira a aparição da tela antes da hora. */
  esconder(): void;
}

/**
 * Cria uma aparição. Só vale em contexto de injeção (campo ou construtor do componente):
 * a rolagem, o redimensionamento e o relógio de sumir são desfeitos junto com ele.
 *
 * `aoEsconder` avisa quem guarda o conteúdo da aparição de que ela saiu da tela.
 */
export function aparicao(opcoes: { duracaoMs?: number; aoEsconder?: () => void } = {}): Aparicao {
  const lugar = signal<Espaco | undefined>(undefined);
  let preferida: Espaco | undefined;
  let relogio: ReturnType<typeof setTimeout> | undefined;
  let cancelarInscricao: (() => void) | undefined;

  const onde = () => (preferida ? desviar(preferida) : maiorEspacoLivre());

  const aoMudar = () => {
    if (lugar()) lugar.set(onde());
  };

  const pararDeOuvir = () => {
    cancelarInscricao?.();
    cancelarInscricao = undefined;
  };

  const esconder = () => {
    clearTimeout(relogio);
    pararDeOuvir();
    preferida = undefined;
    if (lugar() === undefined) return;
    lugar.set(undefined);
    opcoes.aoEsconder?.();
  };

  inject(DestroyRef).onDestroy(() => {
    clearTimeout(relogio);
    pararDeOuvir();
  });

  return {
    lugar: lugar.asReadonly(),
    esconder,
    mostrar(caixa) {
      clearTimeout(relogio);
      preferida = caixa;
      lugar.set(onde());
      cancelarInscricao ??= inscrever(aoMudar);
      if (opcoes.duracaoMs !== undefined) relogio = setTimeout(esconder, opcoes.duracaoMs);
    },
  };
}

/**
 * Dá a um elemento o lugar de uma aparição: fixo na caixa dela, e transparente enquanto ela
 * não tem lugar (sem sair da árvore de acessibilidade, para um `role="status"` ser lido).
 * Quem usa só cuida do visual e do conteúdo.
 */
@Directive({
  selector: '[dhuPorCima]',
  host: {
    '[style.position]': 'lugar() ? "fixed" : null',
    '[style.opacity]': 'lugar() ? null : 0',
    '[style.left.px]': 'lugar()?.left',
    '[style.top.px]': 'lugar()?.top',
    '[style.width.px]': 'lugar()?.width',
    '[style.height.px]': 'lugar()?.height',
  },
})
export class PorCima {
  readonly aparicao = input.required<Aparicao>({ alias: 'dhuPorCima' });
  protected readonly lugar = computed(() => this.aparicao().lugar());
}

/**
 * Se a caixa (em coordenadas da tela) cobre o vídeo agora. É a conferência de um instante,
 * para quem anda sozinho a cada quadro (o meteoro).
 */
export function cobreOVideo(caixa: Caixa): boolean {
  return caixasIntocaveis().some((tela) => cruzam(caixa, tela));
}

/**
 * Se a caixa cobre o vídeo, reconferido a cada rolagem e redimensionamento (coalescidos
 * em um único rAF), além de quando mudarem os sinais lidos por `caixa`. Só vale em
 * contexto de injeção. A caixa vazia (`undefined`) nunca cobre nada.
 */
export function sobreOVideo(
  caixa: () => Caixa | undefined,
  ativo?: () => boolean,
): Signal<boolean> {
  // Zero até a primeira renderização: antes dela o DOM ainda não tem onde medir.
  const medidas = signal(0);
  const remedir = () => medidas.update((n) => n + 1);
  afterNextRender(remedir);

  if (ativo) {
    let cancelar: (() => void) | undefined;
    effect(() => {
      if (ativo()) {
        cancelar ??= inscrever(remedir);
      } else {
        cancelar?.();
        cancelar = undefined;
      }
    });
    inject(DestroyRef).onDestroy(() => {
      cancelar?.();
      cancelar = undefined;
    });
  } else {
    const cancelar = inscrever(remedir);
    inject(DestroyRef).onDestroy(cancelar);
  }

  return computed(() => {
    if (!medidas()) return false;
    const atual = caixa();
    return atual !== undefined && cobreOVideo(atual);
  });
}

/**
 * O maior pedaço da tela que não cruza o vídeo: a tela inteira, se ele não estiver à
 * vista; senão, a maior faixa acima, abaixo ou ao lado dele.
 */
function maiorEspacoLivre(): Espaco {
  const tela: Caixa = { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
  const aVista = caixasIntocaveis().filter((caixa) => cruzam(caixa, tela));
  if (!aVista.length) return espaco(tela);
  const ocupado: Caixa = {
    left: Math.max(0, Math.min(...aVista.map((caixa) => caixa.left))),
    top: Math.max(0, Math.min(...aVista.map((caixa) => caixa.top))),
    right: Math.min(tela.right, Math.max(...aVista.map((caixa) => caixa.right))),
    bottom: Math.min(tela.bottom, Math.max(...aVista.map((caixa) => caixa.bottom))),
  };
  const faixas = [
    { ...tela, bottom: ocupado.top },
    { ...tela, top: ocupado.bottom },
    { ...tela, right: ocupado.left },
    { ...tela, left: ocupado.right },
  ].map(espaco);
  return faixas.reduce((maior, faixa) =>
    faixa.width * faixa.height > maior.width * maior.height ? faixa : maior,
  );
}

/** A caixa onde está, se não cobrir o vídeo; se cobrir, a mesma caixa centrada no maior espaço livre. */
function desviar(caixa: Espaco): Espaco {
  const { left, top, width, height } = caixa;
  if (!cobreOVideo({ left, top, right: left + width, bottom: top + height })) return caixa;
  const livre = maiorEspacoLivre();
  return {
    left: livre.left + Math.max(0, (livre.width - width) / 2),
    top: livre.top + Math.max(0, (livre.height - height) / 2),
    width,
    height,
  };
}

function lerCaixasIntocaveis(): DOMRect[] {
  return Array.from(document.querySelectorAll(NADA_POR_CIMA), (elemento) =>
    elemento.getBoundingClientRect(),
  );
}

export function caixasIntocaveis(): DOMRect[] {
  return caixasDoQuadro ?? lerCaixasIntocaveis();
}

export function cruzam(a: Caixa, b: Caixa): boolean {
  return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
}

export function espaco(caixa: Caixa): Espaco {
  return {
    left: caixa.left,
    top: caixa.top,
    width: Math.max(0, caixa.right - caixa.left),
    height: Math.max(0, caixa.bottom - caixa.top),
  };
}
