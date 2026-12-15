/**
 * A Sequência do Contador: toda a regra de quando ele gira, se corrige, repete e se
 * cansa (a Teimosia), sem Angular, GSAP nem DOM. Quem desenha entra como adaptador
 * (`IniciarAnimacao`), o ritmo do sossego como `agendar`, e o que a Sequência provoca
 * sai pelos `Efeitos`. Assim a regra roda instantânea num teste, e o GSAP fica só
 * na ponta.
 *
 * A máquina de estados é explícita e privada (a spec pede a máquina separada da
 * animação): Entrada → Giro → Trava em 27 → Acerto → Correção → Final. Tocar no
 * número no Final recomeça da Entrada e conta uma repetição; depois de repetições
 * demais, o toque leva à Teimosia: o Contador se cansa e volta ao Final.
 */

/** Os eventos que a linha do tempo da animação avisa, no ritmo dela. */
export type EventoDaLinha = 'girar' | 'travar' | 'acertar' | 'corrigir' | 'concluir';

/** A animação de uma rodada, já iniciada. */
export interface AnimacaoDaSequencia {
  /** Mostra o estado Final de uma vez, sem passar pelas fases. */
  pularAoFinal(): void;
  encerrar(): void;
}

/** Inicia uma rodada da animação e passa a ela quem avisar a cada marco. */
export type IniciarAnimacao = (avisar: (evento: EventoDaLinha) => void) => AnimacaoDaSequencia;

/** O que a Sequência causa no mundo; quem a monta decide como. */
export interface Efeitos {
  /** O toque no número foi aceito. */
  clicou(): void;
  /** O 27 acendeu em verde. */
  acertou(): void;
  /** O Contador se cansou: é a hora de mostrar a confissão e registrar o Easter egg. */
  teimou(): void;
  /** O Contador terminou de admitir o 27: é a hora de esconder a confissão. */
  sossegou(): void;
}

/** Marca um callback para daqui a `milissegundos` e devolve como cancelá-lo. */
export type Agendar = (acao: () => void, milissegundos: number) => () => void;

export interface DependenciasDaSequencia {
  iniciarAnimacao: IniciarAnimacao;
  efeitos: Efeitos;
  /** Quantas repetições normais a Dhu ganha antes de o Contador se cansar. */
  repeticoesAntesDaTeimosia: number;
  /** Por quantos segundos a confissão fica antes do sossego. */
  duracaoDaTeimosia: number;
  /** Lida a cada rodada: a Dhu pode mudar a preferência com o site aberto. */
  movimentoReduzido: () => boolean;
  /** Por padrão, `setTimeout`/`clearTimeout`. */
  agendar?: Agendar;
}

export interface Sequencia {
  /** Começa a primeira rodada. */
  iniciar(): void;
  /** A Dhu tocou no número: só conta no Final. */
  tocar(): void;
  /** Para a animação e cancela o sossego pendente. */
  encerrar(): void;
}

export function criarSequencia(dependencias: DependenciasDaSequencia): Sequencia {
  const { iniciarAnimacao, efeitos, repeticoesAntesDaTeimosia, duracaoDaTeimosia } = dependencias;
  const agendar = dependencias.agendar ?? agendarComTimeout;
  let estado = ESTADO_INICIAL;
  let animacao: AnimacaoDaSequencia | undefined;
  let cancelarSossego: (() => void) | undefined;

  /** Passa o evento à máquina de estados e diz se o estado mudou. */
  function disparar(evento: Evento): boolean {
    const antes = estado;
    estado = avancar(antes, evento, repeticoesAntesDaTeimosia);
    if (estado === antes) return false;
    if (estado.fase === 'acerto') efeitos.acertou();
    return true;
  }

  function rodar(): void {
    animacao?.encerrar();
    animacao = iniciarAnimacao((evento) => void disparar(evento));
    // `progress(1, true)` do GSAP suprime os callbacks: o Final tem de ser avisado à mão.
    if (dependencias.movimentoReduzido()) {
      animacao.pularAoFinal();
      disparar('pularAoFinal');
    }
  }

  function teimar(): void {
    efeitos.teimou();
    cancelarSossego = agendar(() => {
      efeitos.sossegou();
      disparar('sossegar');
    }, duracaoDaTeimosia * 1000);
  }

  return {
    iniciar: rodar,
    tocar() {
      if (!disparar('tocar')) return;
      efeitos.clicou();
      if (estado.fase === 'teimosia') teimar();
      else rodar();
    },
    encerrar() {
      animacao?.encerrar();
      cancelarSossego?.();
    },
  };
}

function agendarComTimeout(acao: () => void, milissegundos: number): () => void {
  const id = setTimeout(acao, milissegundos);
  return () => clearTimeout(id);
}

type Fase = 'entrada' | 'giro' | 'trava' | 'acerto' | 'correcao' | 'final' | 'teimosia';

type Evento =
  | EventoDaLinha
  /** "Reduzir movimento": de qualquer fase direto ao Final. */
  | 'pularAoFinal'
  /** A Dhu tocou no número. */
  | 'tocar'
  /** O Contador terminou de admitir o 27 e volta ao Final. */
  | 'sossegar';

interface EstadoDoContador {
  fase: Fase;
  /** Quantas vezes a Dhu já pediu a sequência de novo desde a última Teimosia. */
  repeticoes: number;
}

const ESTADO_INICIAL: EstadoDoContador = { fase: 'entrada', repeticoes: 0 };

const TRANSICOES: Record<Fase, Partial<Record<Evento, Fase>>> = {
  entrada: { girar: 'giro' },
  giro: { travar: 'trava' },
  trava: { acertar: 'acerto' },
  acerto: { corrigir: 'correcao' },
  correcao: { concluir: 'final' },
  final: { tocar: 'entrada' },
  teimosia: { sossegar: 'final' },
};

/** O estado depois do evento. Um evento fora de hora devolve o mesmo estado. */
function avancar(
  estado: EstadoDoContador,
  evento: Evento,
  repeticoesAntesDaTeimosia: number,
): EstadoDoContador {
  if (
    estado.fase === 'final' &&
    evento === 'tocar' &&
    estado.repeticoes >= repeticoesAntesDaTeimosia
  ) {
    return { fase: 'teimosia', repeticoes: 0 };
  }
  const fase = evento === 'pularAoFinal' ? 'final' : TRANSICOES[estado.fase][evento];
  if (!fase) return estado;
  const repeticoes = estado.repeticoes + (evento === 'tocar' ? 1 : 0);
  return { fase, repeticoes };
}
