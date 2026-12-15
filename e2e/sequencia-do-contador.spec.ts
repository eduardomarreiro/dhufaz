import { expect, test } from '@playwright/test';
import {
  Agendar,
  AnimacaoDaSequencia,
  EventoDaLinha,
  Sequencia,
  criarSequencia,
} from '../src/app/contador/sequencia';

/**
 * A Sequência do Contador sem navegador: animação instantânea de mentira e relógio
 * do sossego na mão do teste. Só se observa o que ela causa (as chamadas aos
 * adaptadores e aos efeitos), nunca as fases por dentro.
 */

const LINHA: EventoDaLinha[] = ['girar', 'travar', 'acertar', 'corrigir', 'concluir'];

interface Montagem {
  sequencia: Sequencia;
  /** Tudo o que a Sequência causou, em ordem. */
  registro: string[];
  /** Quantas rodadas da animação foram iniciadas. */
  rodadas(): number;
  /** Solta o próximo evento da rodada atual, como o GSAP faria no ritmo dele. */
  avisar(evento: EventoDaLinha): void;
  /** Roda a linha inteira da rodada atual até o Final. */
  concluirRodada(): void;
  /** Sossegos agendados e ainda não cancelados nem disparados. */
  pendentes(): { milissegundos: number; disparar(): void }[];
}

function montar(
  opcoes: { reduzido?: boolean; repeticoes?: number; duracao?: number } = {},
): Montagem {
  const registro: string[] = [];
  let rodadas = 0;
  let avisarAtual: (evento: EventoDaLinha) => void = () => undefined;
  const pendentes: { milissegundos: number; disparar(): void }[] = [];

  const agendar: Agendar = (acao, milissegundos) => {
    const tarefa = {
      milissegundos,
      disparar: () => {
        pendentes.splice(pendentes.indexOf(tarefa), 1);
        acao();
      },
    };
    pendentes.push(tarefa);
    return () => {
      const posicao = pendentes.indexOf(tarefa);
      if (posicao >= 0) pendentes.splice(posicao, 1);
    };
  };

  const sequencia = criarSequencia({
    iniciarAnimacao: (avisar) => {
      rodadas++;
      registro.push(`animação ${rodadas} iniciada`);
      avisarAtual = avisar;
      const animacao: AnimacaoDaSequencia = {
        pularAoFinal: () => registro.push(`animação ${rodadas} pulou ao final`),
        encerrar: () => registro.push(`animação ${rodadas} encerrada`),
      };
      return animacao;
    },
    efeitos: {
      clicou: () => registro.push('clique'),
      acertou: () => registro.push('acerto'),
      teimou: () => registro.push('teimosia encontrada'),
      sossegou: () => registro.push('confissão escondida'),
    },
    repeticoesAntesDaTeimosia: opcoes.repeticoes ?? 2,
    duracaoDaTeimosia: opcoes.duracao ?? 3.5,
    movimentoReduzido: () => opcoes.reduzido ?? false,
    agendar,
  });

  return {
    sequencia,
    registro,
    rodadas: () => rodadas,
    avisar: (evento) => avisarAtual(evento),
    concluirRodada: () => LINHA.forEach((evento) => avisarAtual(evento)),
    pendentes: () => pendentes,
  };
}

test('a primeira rodada começa e o Acerto toca quando a animação acerta', () => {
  const m = montar();
  m.sequencia.iniciar();
  expect(m.registro).toEqual(['animação 1 iniciada']);

  m.avisar('girar');
  m.avisar('travar');
  expect(m.registro).not.toContain('acerto');
  m.avisar('acertar');
  expect(m.registro).toEqual(['animação 1 iniciada', 'acerto']);
});

test('um toque no meio da sequência é ignorado', () => {
  const m = montar();
  m.sequencia.iniciar();
  m.avisar('girar');
  m.sequencia.tocar();
  m.avisar('travar');
  m.avisar('acertar');
  m.sequencia.tocar();

  expect(m.rodadas()).toBe(1);
  expect(m.registro).not.toContain('clique');
});

test('um toque no Final clica, encerra a animação anterior e repete', () => {
  const m = montar();
  m.sequencia.iniciar();
  m.concluirRodada();
  m.registro.length = 0;

  m.sequencia.tocar();

  expect(m.registro).toEqual(['clique', 'animação 1 encerrada', 'animação 2 iniciada']);
  m.concluirRodada();
  expect(m.registro.filter((r) => r === 'acerto')).toHaveLength(1);
});

test('depois das repetições configuradas, o toque seguinte é a Teimosia', () => {
  const m = montar({ repeticoes: 2, duracao: 3.5 });
  m.sequencia.iniciar();
  m.concluirRodada();
  for (let repeticao = 0; repeticao < 2; repeticao++) {
    m.sequencia.tocar();
    m.concluirRodada();
  }
  expect(m.rodadas()).toBe(3);
  m.registro.length = 0;

  m.sequencia.tocar();

  expect(m.registro).toEqual(['clique', 'teimosia encontrada']);
  expect(m.rodadas()).toBe(3);
  expect(m.pendentes().map((p) => p.milissegundos)).toEqual([3500]);

  // Enquanto o Contador admite o 27, tocar não faz nada.
  m.sequencia.tocar();
  expect(m.registro).toEqual(['clique', 'teimosia encontrada']);
});

test('o sossego volta ao Final e a contagem de repetições recomeça', () => {
  const m = montar({ repeticoes: 1 });
  m.sequencia.iniciar();
  m.concluirRodada();
  m.sequencia.tocar();
  m.concluirRodada();
  m.sequencia.tocar(); // Teimosia
  m.registro.length = 0;

  m.pendentes()[0].disparar();
  expect(m.registro).toEqual(['confissão escondida']);
  expect(m.pendentes()).toHaveLength(0);

  // De volta ao Final: a repetição seguinte é normal, e só a outra é Teimosia.
  m.sequencia.tocar();
  expect(m.registro.slice(1)).toEqual(['clique', 'animação 2 encerrada', 'animação 3 iniciada']);
  m.concluirRodada();
  m.registro.length = 0;
  m.sequencia.tocar();
  expect(m.registro).toEqual(['clique', 'teimosia encontrada']);
});

test('com movimento reduzido, a animação pula direto ao Final e o toque já repete', () => {
  const m = montar({ reduzido: true });
  m.sequencia.iniciar();
  expect(m.registro).toEqual(['animação 1 iniciada', 'animação 1 pulou ao final']);

  m.sequencia.tocar();
  expect(m.registro.slice(2)).toEqual([
    'clique',
    'animação 1 encerrada',
    'animação 2 iniciada',
    'animação 2 pulou ao final',
  ]);
});

test('encerrar para a animação e cancela o sossego pendente', () => {
  const m = montar({ repeticoes: 0 });
  m.sequencia.iniciar();
  m.concluirRodada();
  m.sequencia.tocar(); // Teimosia
  expect(m.pendentes()).toHaveLength(1);
  m.registro.length = 0;

  m.sequencia.encerrar();

  expect(m.registro).toEqual(['animação 1 encerrada']);
  expect(m.pendentes()).toHaveLength(0);
});
