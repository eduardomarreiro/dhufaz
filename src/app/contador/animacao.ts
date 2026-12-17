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

type Curva = (progresso: number) => number;
type CorRgba = [number, number, number, number];

/** Velocidade do Giro, em dígitos por segundo, a partir da qual o desfoque é total. */
const VELOCIDADE_DO_DESFOQUE_TOTAL = 28;

/**
 * A camada de animação do Contador em TypeScript puro (`requestAnimationFrame` +
 * `performance.now()`). Só desenha: quem decide em que fase o Contador está é a
 * Sequência, avisada por `avisar` no ritmo da animação.
 */
export function animarContador(
  cena: Cena,
  tempos: TemposDoContador,
  /** O dígito em que o Giro trava. */
  digitoDoGiro: number,
  avisar: (evento: EventoDaLinha) => void,
): Animacao {
  // Cada sequência começa do que o CSS desenha, sem restos da anterior.
  for (const elemento of Object.values(cena).flat()) {
    elemento.removeAttribute('style');
  }

  const linha = criarLinha(cena, tempos, digitoDoGiro, avisar);
  let quadro = 0;
  let inicio: number | undefined;
  let encerrada = false;

  const avancar = (agora: number) => {
    if (encerrada) return;
    inicio ??= agora;
    const tempo = Math.max(0, (agora - inicio) / 1000);
    const terminou = linha.desenhar(tempo, false);
    if (terminou) {
      quadro = 0;
      return;
    }
    quadro = requestAnimationFrame(avancar);
  };

  quadro = requestAnimationFrame(avancar);

  return {
    pularAoFinal() {
      if (encerrada) return;
      cancelAnimationFrame(quadro);
      quadro = 0;
      encerrada = true;
      linha.desenhar(linha.duracao, true);
    },
    encerrar() {
      encerrada = true;
      cancelAnimationFrame(quadro);
      quadro = 0;
    },
  };
}

function criarLinha(
  cena: Cena,
  t: TemposDoContador,
  digitoDoGiro: number,
  avisar: (evento: EventoDaLinha) => void,
) {
  const cores = lerCores(cena.lcd);
  const corAcesa = lerCor(cores.aceso);
  const corHalo = lerCor(cores.halo);
  const corHaloExterno = lerCor(cores.haloExterno);
  const corAcerto = lerCor(cores.acerto);
  const corHaloAcerto = lerCor(cores.haloDoAcerto);
  const corFantasma = lerCor(cores.fantasma);
  const corFantasmaAcerto = lerCor(cores.fantasmaDoAcerto);

  const easeEntrada = resolverCurva(t.entradaEase);
  const easeGiro = resolverCurva(t.giroEase);
  const easeAcende = resolverCurva(t.acendeEase);
  const easePulo = resolverCurva(t.puloEase);
  const easeBrilho = resolverCurva(t.brilhoEase);
  const easeBalanco = resolverCurva(t.balancoEase);
  const easeQueda = resolverCurva(t.quedaEase);
  const easeSubida = resolverCurva(t.subidaEase);
  const easeQuase = resolverCurva(t.quaseEase);
  const easeCor = resolverCurva(t.corEase);

  const acesos = [cena.dezena, cena.travada];
  const celulasDoRolo = cena.rolo.children.length || 1;
  const alvoDoGiro = t.voltas * 10 + digitoDoGiro;

  // Cronologia fiel à sequência original.
  const staggerPalavras = t.entradaDuracao * t.entradaEscalonamentoFracao;
  const fimPalavras =
    cena.palavras.length > 0 ? (cena.palavras.length - 1) * staggerPalavras + t.entradaDuracao : 0;
  const fimEntrada = Math.max(fimPalavras, t.entradaNumeroAtraso + t.entradaDuracao);

  const inicioGiro = fimEntrada + t.atrasoGiro;
  const fimGiro = inicioGiro + t.giroDuracao;

  const acerto = fimGiro + t.pausaTrava;
  const fimAcende = acerto + t.acendeDuracao;
  const fimPulo = acerto + t.puloDuracao * 2;
  const fimBrilho = acerto + t.brilhoDuracao;

  const inicioDasPiscadas = acerto + t.acendeDuracao;
  const piscada = t.piscadaDuracao;
  const corte = piscada * t.piscadaCorteFracao;

  const correcao = inicioDasPiscadas + t.piscadas * piscada + t.pausaTroca;
  const daTroca = (fracao: number) => t.trocaDuracao * fracao;
  const naTroca = (fracao: number) => correcao + t.trocaDuracao * fracao;

  const fimBalanco = naTroca(t.balancoFracao);
  const inicioQueda = fimBalanco;
  const fimQueda = inicioQueda + daTroca(t.quedaFracao);
  const inicioSumico = naTroca(t.sumicoAtrasoFracao);
  const fimSumico = inicioSumico + daTroca(t.sumicoFracao);

  const subida = naTroca(t.subidaAtrasoFracao);
  const fimSubida = subida + daTroca(t.subidaFracao);
  const fimRetornoCor = subida + t.retornoCorDuracao;

  const entradaDoQuase = naTroca(t.quaseAtrasoFracao);
  const fimJanelaQuase = entradaDoQuase + t.quaseDuracao;
  const duracaoLetraQuase = t.quaseDuracao * t.quaseLetraFracao;
  const staggerLetraQuase = t.quaseDuracao * t.quaseEscalonamentoFracao;
  const fimLetrasQuase =
    cena.letrasDoQuase.length > 0
      ? entradaDoQuase + (cena.letrasDoQuase.length - 1) * staggerLetraQuase + duracaoLetraQuase
      : entradaDoQuase;

  const duracao = Math.max(
    fimPulo,
    fimBrilho,
    fimQueda,
    fimSumico,
    fimSubida,
    fimRetornoCor,
    fimJanelaQuase,
    fimLetrasQuase,
  );

  // Estado dos eventos e leituras lazy.
  let disparouGirar = false;
  let disparouTravar = false;
  let disparouAcertar = false;
  let disparouCorrigir = false;
  let disparouConcluir = false;

  let ultimaPosicaoRolo = 0;
  let ultimoInstanteRolo = inicioGiro;
  let quedaY: number | undefined;
  let larguraQuase: number | undefined;

  const aplicarAutoAlpha = (elemento: HTMLElement, valor: number) => {
    const limitado = limitar(valor);
    elemento.style.opacity = String(limitado);
    elemento.style.visibility = limitado <= 0.001 ? 'hidden' : 'visible';
  };

  const desenhar = (tempo: number, silenciarEventos: boolean): boolean => {
    const clamped = Math.min(tempo, duracao);

    // 1. Entrada: palavras (sem blur caro) + LCD.
    for (let i = 0; i < cena.palavras.length; i++) {
      const p = easeEntrada(progresso(clamped, i * staggerPalavras, t.entradaDuracao));
      const palavra = cena.palavras[i];
      palavra.style.opacity = String(p);
      palavra.style.transform = p >= 1 ? 'none' : `translate3d(0, ${(1 - p) * 18}px, 0)`;
    }

    const pLcdEntrada = easeEntrada(progresso(clamped, t.entradaNumeroAtraso, t.entradaDuracao));
    let lcdY = (1 - pLcdEntrada) * 12;
    let lcdScale = 1;
    if (clamped >= acerto && clamped < fimPulo) {
      const local = clamped - acerto;
      if (local <= t.puloDuracao) {
        lcdScale = 1 + t.puloEscala * easePulo(progresso(local, 0, t.puloDuracao));
      } else {
        lcdScale =
          1 + t.puloEscala * (1 - easePulo(progresso(local, t.puloDuracao, t.puloDuracao)));
      }
    }
    cena.lcd.style.opacity = String(pLcdEntrada);
    cena.lcd.style.transform =
      lcdY === 0 && lcdScale === 1 ? 'none' : `translate3d(0, ${lcdY}px, 0) scale(${lcdScale})`;

    // 2. Giro: rolo desacelerando com rastro pela velocidade.
    if (clamped >= inicioGiro && !disparouGirar && !silenciarEventos) {
      disparouGirar = true;
      avisar('girar');
    }

    if (clamped < fimGiro) {
      if (clamped >= inicioGiro) {
        const pGiro = easeGiro(progresso(clamped, inicioGiro, t.giroDuracao));
        const nova = alvoDoGiro * pGiro;
        const decorrido = clamped - ultimoInstanteRolo;
        const velocidade = decorrido > 0 ? Math.abs(nova - ultimaPosicaoRolo) / decorrido : 0;
        const forca = Math.min(1, velocidade / VELOCIDADE_DO_DESFOQUE_TOTAL) * t.giroDesfoque;
        ultimaPosicaoRolo = nova;
        ultimoInstanteRolo = clamped;
        const yPct = (-(nova % 10) * 100) / celulasDoRolo;
        cena.rolo.style.transform = `translate3d(0, ${yPct}%, 0) scaleY(${1 + 0.07 * forca})`;
        cena.rolo.style.textShadow = forca > 0.02 ? rastro(forca) : '';
      }
    } else {
      if (!disparouTravar && !silenciarEventos) {
        disparouTravar = true;
        avisar('travar');
      }
      aplicarAutoAlpha(cena.janelaDoRolo, 0);
      cena.rolo.style.textShadow = '';
    }

    // 3. Acerto: cor, brilho, piscadas e retorno da cor na subida do 3.
    if (clamped >= acerto && !disparouAcertar && !silenciarEventos) {
      disparouAcertar = true;
      avisar('acertar');
    }

    // Brilho radial (só a partir do acerto, como `immediateRender: false`).
    if (clamped >= acerto) {
      const pBrilho = easeBrilho(progresso(clamped, acerto, t.brilhoDuracao));
      cena.brilho.style.opacity = String(0.6 * (1 - pBrilho));
      cena.brilho.style.transform = `scale(${0.5 + 1.3 * pBrilho})`;
    }

    // Opacidade das piscadas sobre [dezena, travada].
    let opacidadeAcesos = 1;
    for (let i = 0; i < t.piscadas; i++) {
      const ciclo = inicioDasPiscadas + i * piscada;
      const apaga = ciclo + piscada * t.piscadaAcesaFracao;
      const acende = ciclo + piscada - corte;
      if (clamped >= apaga && clamped < apaga + corte) {
        opacidadeAcesos = 1 - progresso(clamped, apaga, corte);
      } else if (clamped >= apaga + corte && clamped < acende) {
        opacidadeAcesos = 0;
      } else if (clamped >= acende && clamped < ciclo + piscada) {
        opacidadeAcesos = progresso(clamped, acende, corte);
      }
    }
    cena.dezena.style.opacity = String(opacidadeAcesos);

    // Cor da dezena e da travada, e --fantasma no LCD.
    if (clamped >= acerto) {
      const pAcende = easeAcende(progresso(clamped, acerto, t.acendeDuracao));
      const pFantasmaAcende = easeCor(progresso(clamped, acerto, t.acendeDuracao));

      if (clamped < subida) {
        const corTexto = misturarCor(corAcesa, corAcerto, pAcende);
        const halo1 = misturarCor(corHalo, corAcerto, pAcende);
        const halo2 = misturarCor(corHaloExterno, corHaloAcerto, pAcende);
        const sombra = brilhoDoTexto(halo1, halo2);
        for (const el of acesos) {
          el.style.color = corTexto;
          el.style.textShadow = sombra;
        }
        cena.lcd.style.setProperty(
          '--fantasma',
          misturarCor(corFantasma, corFantasmaAcerto, pFantasmaAcende),
        );
      } else {
        const pVolta = easeCor(progresso(clamped, subida, t.retornoCorDuracao));
        const corDezena = misturarCor(corAcerto, corAcesa, pVolta);
        const halo1 = misturarCor(corAcerto, corHalo, pVolta);
        const halo2 = misturarCor(corHaloAcerto, corHaloExterno, pVolta);
        cena.dezena.style.color = corDezena;
        cena.dezena.style.textShadow = brilhoDoTexto(halo1, halo2);
        cena.lcd.style.setProperty(
          '--fantasma',
          misturarCor(corFantasmaAcerto, corFantasma, pVolta),
        );

        // O 7 mantém a cor do acerto enquanto cai e some.
        cena.travada.style.color = formatarCor(corAcerto);
        cena.travada.style.textShadow = brilhoDoTexto(
          formatarCor(corAcerto),
          formatarCor(corHaloAcerto),
        );
      }
    }

    // 4. Correção "Gravidade": 7 balança/cai/some, 3 sobe, "quase" empurra.
    if (clamped >= correcao && !disparouCorrigir && !silenciarEventos) {
      disparouCorrigir = true;
      avisar('corrigir');
    }

    if (clamped >= fimGiro) {
      let opacidadeTravada = opacidadeAcesos;
      if (clamped >= inicioSumico) {
        const pSumico = easeCor(progresso(clamped, inicioSumico, daTroca(t.sumicoFracao)));
        opacidadeTravada = 1 - pSumico;
      }
      aplicarAutoAlpha(cena.travada, opacidadeTravada);

      if (clamped < correcao) {
        cena.travada.style.transform = '';
      } else if (clamped < inicioQueda) {
        const pBalanco = easeBalanco(progresso(clamped, correcao, daTroca(t.balancoFracao)));
        cena.travada.style.transform = `rotate(${-9 * pBalanco}deg)`;
      } else {
        quedaY ??= innerHeight * 0.75;
        const pQueda = easeQueda(progresso(clamped, inicioQueda, daTroca(t.quedaFracao)));
        const y = quedaY * pQueda;
        const xEm = 0.12 * pQueda;
        const rot = -9 + (34 + 9) * pQueda;
        cena.travada.style.transform = `translate3d(${xEm}em, ${y}px, 0) rotate(${rot}deg)`;
      }
    }

    if (clamped >= subida) {
      const pSubida = easeSubida(progresso(clamped, subida, daTroca(t.subidaFracao)));
      aplicarAutoAlpha(cena.corrigida, 1);
      cena.corrigida.style.transform =
        clamped >= fimSubida
          ? 'translate3d(0, 0, 0)'
          : `translate3d(0, ${(1 - pSubida) * 115}%, 0)`;
    }

    if (clamped >= entradaDoQuase) {
      if (clamped >= duracao) {
        cena.janelaDoQuase.style.width = 'auto';
      } else {
        larguraQuase ??= cena.quase.offsetWidth;
        const pJanela = easeQuase(progresso(clamped, entradaDoQuase, t.quaseDuracao));
        cena.janelaDoQuase.style.width = `${larguraQuase * pJanela}px`;
      }

      for (let i = 0; i < cena.letrasDoQuase.length; i++) {
        const start = entradaDoQuase + i * staggerLetraQuase;
        const letra = cena.letrasDoQuase[i];
        if (clamped < start) {
          aplicarAutoAlpha(letra, 0);
          continue;
        }
        const pLetra = easeQuase(progresso(clamped, start, duracaoLetraQuase));
        aplicarAutoAlpha(letra, pLetra);
        letra.style.transform =
          pLetra >= 1
            ? 'none'
            : `translate3d(0, ${(1 - pLetra) * 110}%, 0) rotate(${-8 * (1 - pLetra)}deg)`;
      }
    }

    if (clamped >= duracao) {
      if (!disparouConcluir && !silenciarEventos) {
        disparouConcluir = true;
        avisar('concluir');
      }
      return true;
    }
    return false;
  };

  return { duracao, desenhar };
}

function progresso(tempo: number, inicio: number, duracao: number): number {
  if (duracao <= 0) return tempo >= inicio ? 1 : 0;
  return limitar((tempo - inicio) / duracao);
}

function limitar(valor: number): number {
  return Math.min(1, Math.max(0, valor));
}

function resolverCurva(nome: string): Curva {
  switch (nome) {
    case 'none':
    case 'linear':
      return (p) => p;
    case 'power1.out':
      return (p) => 1 - (1 - p) ** 2;
    case 'power2.out':
      return (p) => 1 - (1 - p) ** 3;
    case 'power3.out':
      return (p) => 1 - (1 - p) ** 4;
    case 'power4.out':
      return (p) => 1 - (1 - p) ** 5;
    case 'power1.in':
      return (p) => p ** 2;
    case 'power2.in':
      return (p) => p ** 3;
    case 'power3.in':
      return (p) => p ** 4;
    case 'power4.in':
      return (p) => p ** 5;
    default: {
      const back = nome.match(/^back\.out(?:\(([\d.]+)\))?$/);
      if (back) {
        const s = back[1] ? Number(back[1]) : 1.70158;
        return (p) => {
          const u = p - 1;
          return 1 + (s + 1) * u ** 3 + s * u ** 2;
        };
      }
      return (p) => p;
    }
  }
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

function lerCor(valor: string): CorRgba {
  const texto = valor.trim();
  if (texto.startsWith('#')) {
    const hex = texto.slice(1);
    if (hex.length === 3) {
      return [
        parseInt(hex[0] + hex[0], 16),
        parseInt(hex[1] + hex[1], 16),
        parseInt(hex[2] + hex[2], 16),
        1,
      ];
    }
    if (hex.length === 6 || hex.length === 8) {
      return [
        parseInt(hex.slice(0, 2), 16),
        parseInt(hex.slice(2, 4), 16),
        parseInt(hex.slice(4, 6), 16),
        hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1,
      ];
    }
  }
  const match = texto.match(/rgba?\(([^)]+)\)/);
  if (match) {
    const partes = match[1]
      .replace('/', ' ')
      .split(/[\s,]+/)
      .filter(Boolean);
    if (partes.length >= 3) {
      return [
        Number(partes[0]),
        Number(partes[1]),
        Number(partes[2]),
        partes[3] !== undefined ? Number(partes[3]) : 1,
      ];
    }
  }
  return [255, 255, 255, 1];
}

function misturarCor(a: CorRgba, b: CorRgba, p: number): string {
  const t = limitar(p);
  return formatarCor([
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
    a[3] + (b[3] - a[3]) * t,
  ]);
}

function formatarCor([r, g, b, a]: CorRgba): string {
  const rr = Math.round(r);
  const gg = Math.round(g);
  const bb = Math.round(b);
  if (a >= 0.999) return `rgb(${rr}, ${gg}, ${bb})`;
  return `rgba(${rr}, ${gg}, ${bb}, ${Math.round(a * 1000) / 1000})`;
}

/** As mesmas três camadas do `text-shadow` de `.aceso`. */
function brilhoDoTexto(cor: string, externo: string): string {
  return `0px 0px 0.03em ${cor}, 0px 0px 0.14em ${cor}, 0px 0px 0.45em ${externo}`;
}
