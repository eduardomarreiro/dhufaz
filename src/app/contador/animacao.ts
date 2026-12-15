import { gsap } from 'gsap';
import { TemposDoContador } from '../conteudo/conteudo.model';
import { EventoDaLinha } from './sequencia';

/** Os elementos que a animação mexe, achados no template do Contador. */
export interface Cena {
  palavras: HTMLElement[];
  lcd: HTMLElement;
  brilho: HTMLElement;
  dezena: HTMLElement;
  janelaDoRolo: HTMLElement;
  rolo: HTMLElement;
  /** O 7, solto do rolo para poder cair. */
  travada: HTMLElement;
  /** O 3 que sobe do chão. */
  corrigida: HTMLElement;
  janelaDoQuase: HTMLElement;
  quase: HTMLElement;
  letrasDoQuase: HTMLElement[];
}

export interface Animacao {
  /** Mostra o estado Final de uma vez, sem passar pelas fases. */
  pularAoFinal(): void;
  encerrar(): void;
}

/**
 * A camada de animação do Contador (GSAP). Só desenha: quem decide em que fase o
 * Contador está é a Sequência, avisada por `avisar` no ritmo da animação.
 */
export function animarContador(
  cena: Cena,
  tempos: TemposDoContador,
  /** O dígito em que o Giro trava. */
  digitoDoGiro: number,
  avisar: (evento: EventoDaLinha) => void,
): Animacao {
  // Cada sequência começa do que o CSS desenha, sem restos da anterior.
  gsap.set(Object.values(cena).flat(), { clearProps: 'all' });
  const linha = montar(cena, tempos, digitoDoGiro, avisar);
  return {
    pularAoFinal: () => void linha.progress(1, true).pause(),
    encerrar: () => void linha.kill(),
  };
}

function montar(
  cena: Cena,
  t: TemposDoContador,
  digitoDoGiro: number,
  avisar: (evento: EventoDaLinha) => void,
): gsap.core.Timeline {
  const cores = lerCores(cena.lcd);
  const acesos = [cena.dezena, cena.travada];
  const linha = gsap.timeline();

  // Entrada: "Dhuzinha faz 20".
  linha.fromTo(
    cena.palavras,
    { opacity: 0, y: 18, filter: 'blur(6px)' },
    {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      duration: t.entradaDuracao,
      stagger: t.entradaDuracao * t.entradaEscalonamentoFracao,
      ease: t.entradaEase,
    },
  );
  linha.fromTo(
    cena.lcd,
    { opacity: 0, y: 12 },
    { opacity: 1, y: 0, duration: t.entradaDuracao, ease: t.entradaEase },
    `<${t.entradaNumeroAtraso}`,
  );

  // Giro: o rolo de caça-níquel desacelera e trava.
  linha.addLabel('giro', `+=${t.atrasoGiro}`);
  linha.call(avisar, ['girar'], 'giro');
  linha.to(
    rolar(cena.rolo, t.giroDesfoque, () => linha.time()),
    { posicao: t.voltas * 10 + digitoDoGiro, duration: t.giroDuracao, ease: t.giroEase },
    'giro',
  );
  linha.set(cena.janelaDoRolo, { autoAlpha: 0 });
  linha.set(cena.travada, { autoAlpha: 1 });
  linha.call(avisar, ['travar']);

  // Acerto: acende em verde, dá um pulo e pisca seco, como num LCD.
  const acerto = linha.duration() + t.pausaTrava;
  linha.call(avisar, ['acertar'], acerto);
  linha.to(
    acesos,
    {
      color: cores.acerto,
      textShadow: brilhoDoTexto(cores.acerto, cores.haloDoAcerto),
      duration: t.acendeDuracao,
      ease: t.acendeEase,
    },
    acerto,
  );
  linha.to(
    cena.lcd,
    { '--fantasma': cores.fantasmaDoAcerto, duration: t.acendeDuracao, ease: t.corEase },
    acerto,
  );
  linha.to(
    cena.lcd,
    { scale: 1 + t.puloEscala, duration: t.puloDuracao, ease: t.puloEase, yoyo: true, repeat: 1 },
    acerto,
  );
  linha.fromTo(
    cena.brilho,
    { opacity: 0.6, scale: 0.5 },
    {
      opacity: 0,
      scale: 1.8,
      duration: t.brilhoDuracao,
      ease: t.brilhoEase,
      immediateRender: false,
    },
    acerto,
  );
  const inicioDasPiscadas = acerto + t.acendeDuracao;
  const piscada = t.piscadaDuracao;
  for (let i = 0; i < t.piscadas; i++) {
    const ciclo = inicioDasPiscadas + i * piscada;
    const corte = piscada * t.piscadaCorteFracao;
    const apaga = ciclo + piscada * t.piscadaAcesaFracao;
    linha.to(acesos, { opacity: 0, duration: corte, ease: 'none' }, apaga);
    linha.to(acesos, { opacity: 1, duration: corte, ease: 'none' }, ciclo + piscada - corte);
  }

  // Correção "Gravidade": o 7 balança e cai, o 3 sobe do chão, o "quase" empurra o número.
  const correcao = inicioDasPiscadas + t.piscadas * piscada + t.pausaTroca;
  const naTroca = (fracao: number) => correcao + t.trocaDuracao * fracao;
  const daTroca = (fracao: number) => t.trocaDuracao * fracao;
  linha.call(avisar, ['corrigir'], correcao);
  linha.to(
    cena.travada,
    { rotation: -9, duration: daTroca(t.balancoFracao), ease: t.balancoEase },
    correcao,
  );
  linha.to(
    cena.travada,
    {
      y: () => innerHeight * 0.75,
      x: '0.12em',
      rotation: 34,
      duration: daTroca(t.quedaFracao),
      ease: t.quedaEase,
    },
    naTroca(t.balancoFracao),
  );
  linha.to(
    cena.travada,
    { autoAlpha: 0, duration: daTroca(t.sumicoFracao), ease: t.corEase },
    naTroca(t.sumicoAtrasoFracao),
  );

  const subida = naTroca(t.subidaAtrasoFracao);
  linha.set(cena.corrigida, { autoAlpha: 1 }, subida);
  linha.fromTo(
    cena.corrigida,
    { yPercent: 115 },
    { yPercent: 0, duration: daTroca(t.subidaFracao), ease: t.subidaEase },
    subida,
  );
  // A dezena e os segmentos apagados voltam à cor normal enquanto o 3 sobe.
  linha.to(
    cena.dezena,
    {
      color: cores.aceso,
      textShadow: brilhoDoTexto(cores.halo, cores.haloExterno),
      duration: t.retornoCorDuracao,
      ease: t.corEase,
    },
    subida,
  );
  linha.to(
    cena.lcd,
    { '--fantasma': cores.fantasma, duration: t.retornoCorDuracao, ease: t.corEase },
    subida,
  );

  const entradaDoQuase = naTroca(t.quaseAtrasoFracao);
  linha.to(
    cena.janelaDoQuase,
    { width: () => cena.quase.offsetWidth, duration: t.quaseDuracao, ease: t.quaseEase },
    entradaDoQuase,
  );
  linha.fromTo(
    cena.letrasDoQuase,
    { yPercent: 110, autoAlpha: 0, rotation: -8 },
    {
      yPercent: 0,
      autoAlpha: 1,
      rotation: 0,
      duration: t.quaseDuracao * t.quaseLetraFracao,
      stagger: t.quaseDuracao * t.quaseEscalonamentoFracao,
      ease: t.quaseEase,
    },
    entradaDoQuase,
  );

  // Solta a largura, para o "quase" acompanhar a tela se ela mudar.
  linha.set(cena.janelaDoQuase, { width: 'auto' });
  linha.call(avisar, ['concluir']);
  return linha;
}

/** Velocidade do Giro, em dígitos por segundo, a partir da qual o desfoque é total. */
const VELOCIDADE_DO_DESFOQUE_TOTAL = 28;

/** O que o Giro anima: cada posição é um dígito do rolo, com desfoque pela velocidade. */
function rolar(rolo: HTMLElement, desfoque: number, tempo: () => number) {
  const celulas = rolo.children.length;
  let atual = 0;
  let instante = 0;
  return {
    get posicao() {
      return atual;
    },
    set posicao(nova: number) {
      // Pela velocidade, e não por quadro, para o desfoque ser o mesmo a 60 ou a 120 Hz.
      const agora = tempo();
      const decorrido = agora - instante;
      const velocidade = decorrido > 0 ? Math.abs(nova - atual) / decorrido : 0;
      const forca = Math.min(1, velocidade / VELOCIDADE_DO_DESFOQUE_TOTAL) * desfoque;
      atual = nova;
      instante = agora;
      gsap.set(rolo, { yPercent: (-(nova % 10) * 100) / celulas, scaleY: 1 + 0.07 * forca });
      rolo.style.textShadow = forca > 0.02 ? rastro(forca) : '';
    },
  };
}

/** Cópias apagadas do dígito acima e abaixo, em duas distâncias. */
function rastro(forca: number): string {
  const camada = (distancia: number, opacidade: number) =>
    `0 ${distancia * forca}em 0 rgb(239 230 255 / ${opacidade * forca})`;
  return [camada(-0.11, 0.35), camada(0.11, 0.35), camada(-0.24, 0.16), camada(0.24, 0.16)].join();
}

/** As cores saem do sistema visual, para o verde ser sempre o mesmo do Acerto. */
function lerCores(elemento: HTMLElement) {
  const estilo = getComputedStyle(elemento);
  const cor = (nome: string) => estilo.getPropertyValue(nome).trim();
  return {
    aceso: cor('--lcd-aceso'),
    halo: cor('--lcd-halo'),
    haloExterno: cor('--lcd-halo-externo'),
    acerto: cor('--acerto'),
    haloDoAcerto: cor('--acerto-halo'),
    fantasma: cor('--lcd-apagado'),
    fantasmaDoAcerto: cor('--acerto-apagado'),
  };
}

/** As mesmas três camadas do `text-shadow` de `.aceso`, para o GSAP poder interpolar. */
function brilhoDoTexto(cor: string, externo: string): string {
  return `0px 0px 0.03em ${cor}, 0px 0px 0.14em ${cor}, 0px 0px 0.45em ${externo}`;
}
