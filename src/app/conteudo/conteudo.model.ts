import type { EasterEgg } from '../easter-eggs/easter-eggs';

/**
 * Tudo o que o Autor personaliza no site. Os componentes nunca têm texto pessoal
 * escrito neles: leem daqui, via o token `CONTEUDO`.
 */
export interface Conteudo {
  contagemRegressiva: {
    /** Frase acima dos dígitos, por exemplo "Dhuzinha faz…". */
    titulo: string;
  };
  perfil: {
    /** O título da aba do navegador quando o Perfil está aberto. */
    tituloDaPagina: string;
    /** O cartão de título, no estilo "Aquele em que…", que abre cada seção do Perfil. */
    cartoesDeTitulo: CartoesDeTitulo;
  };
  /** A tela de entrada no estilo das intros em Flash de 2005. */
  intro: {
    selo: string;
    nome: string;
    carregado: string;
    /** O botão que leva ao Perfil. */
    entrar: string;
    /** A piada: um "pular intro" que dá no mesmo lugar. */
    pularIntro: string;
    piada: string;
    rodape: string;
  };
  contador: ConteudoDoContador;
  quemSouEu: ConteudoDoQuemSouEu;
  mural: ConteudoDoMural;
  player: ConteudoDoPlayer;
  recado: ConteudoDoRecado;
  creditos: ConteudoDosCreditos;
  /** O Mapa do Maroto, que navega entre as seções do Perfil. */
  mapa: {
    /** O gatilho que abre o Mapa: "Juro solenemente não fazer nada de bom". */
    abrir: string;
    /** O botão que fecha o Mapa: "Malfeito feito". */
    fechar: string;
    /** O nome do Mapa, para leitores de tela. */
    titulo: string;
    /** O nome escrito ao lado das pegadas, na seção onde a Dhu está. */
    pegadas: string;
  };
  easterEggs: ConteudoDosEasterEggs;
  /** Os nomes, para leitores de tela, do botão que liga e desliga os efeitos sonoros. */
  som: { ligar: string; desligar: string };
  previa: {
    /**
     * Valor do parâmetro `?previa=` que libera o Perfil antes da data.
     * Não é segurança: só evita que a Dhu veja a surpresa por acaso.
     */
    segredo: string;
  };
}

/** Os Easter eggs: o placar, o cartão de Regras e os limiares de cada um. */
export interface ConteudoDosEasterEggs {
  /** Antes do placar: "segredos encontrados" (o site completa com o placar, ": X/6"). */
  placar: string;
  /** O anúncio verde do Acerto quando a Dhu encontra um Easter egg. */
  encontrado: string;
  /** O cartão de Regras, no tom de Meninas Malvadas. */
  regras: {
    titulo: string;
    /** Antes do número de cada regra: "Regra nº". */
    regra: string;
    /** Uma dica por Easter egg. A ordem das regras fica em `easter-eggs/easter-eggs.ts`. */
    dicas: Record<EasterEgg, string>;
  };
  /** O Contador que se cansa de repetir. */
  teimosia: {
    /** Quantas repetições normais antes de o Contador se cansar (a spec sugere 2). */
    repeticoes: number;
    /** O que ele admite: "tá bom, 27… mas fica entre nós". */
    frase: string;
    /** Por quantos segundos a frase fica antes de ele voltar ao "quase 23". */
    duracao: number;
  };
  /** A luz da varinha: segurar o dedo no Céu revela uma frase escondida do Autor. */
  lumos: {
    /** A frase escondida, escrita pelo Autor. */
    frase: string;
    /**
     * A marca de texto provisório, mostrada junto da frase enquanto o Autor não escreve a
     * definitiva. Apague este campo quando a frase for a de verdade.
     */
    provisorio?: string;
    /** Por quantos segundos o dedo precisa ficar no Céu para a varinha acender. */
    toqueLongo: number;
  };
  /** O meteoro que cruza o Céu de vez em quando e pode ser tocado. */
  meteoro: {
    /** O que aparece quando a Dhu toca nele: "faça um pedido". */
    pedido: string;
  };
  /** O site rosa: sozinho às quartas, ou por um momento com o adesivo, em qualquer dia. */
  quartaRosa: {
    /** O que está escrito no adesivo: "nas quartas usamos rosa". */
    adesivo: string;
    /** Por quantos segundos o adesivo deixa o site rosa. */
    duracao: number;
  };
  /** O cartão de passagem de tempo, quando a Dhu volta ao site depois de sair dele. */
  muitasHorasDepois: {
    /** O que o cartão diz: "Muitas horas depois…". */
    cartao: string;
    /** Quantos segundos fora do site, no mínimo, para o cartão aparecer na volta. */
    minimoFora: number;
  };
  /** O que a amostra roxa do "Quem sou eu" conta quando a Dhu toca nela. */
  porQueRoxo: string;
}

/** Um texto por seção do Perfil. A ordem das seções fica em `perfil/secoes.ts`. */
export interface CartoesDeTitulo {
  intro: string;
  contador: string;
  quemSouEu: string;
  mural: string;
  player: string;
  recado: string;
  creditos: string;
}

/** Os campos do "Quem sou eu". */
export type CampoDoQuemSouEu =
  'apelidos' | 'signo' | 'paixoes' | 'musicaDoMomento' | 'frase' | 'humor';

/**
 * O "Quem sou eu" do Perfil, como nas páginas pessoais de 2005. Todos os valores são
 * escritos pelo Autor; um campo vazio (`''` ou `[]`) simplesmente não aparece.
 */
export interface ConteudoDoQuemSouEu {
  apelidos: string[];
  signo: string;
  paixoes: string[];
  musicaDoMomento: string;
  frase: string;
  humor: string;
  /** O rótulo de cada campo, mostrado antes do valor. */
  rotulos: Record<CampoDoQuemSouEu, string>;
  /** O nome da amostra da cor roxa, ao lado do "Quem sou eu". */
  amostra: string;
}

/** O Recado do Autor para a Dhu, no fim do Perfil. Existe exatamente um. */
export interface ConteudoDoRecado {
  /** Um item por parágrafo. */
  paragrafos: string[];
  assinatura: string;
  /**
   * A marca de texto provisório, mostrada bem à vista enquanto o Autor não escreve o
   * Recado de verdade. Apague este campo quando o Recado for o definitivo.
   */
  provisorio?: string;
}

/** Os créditos do episódio, no fim do Perfil, como no fim de um episódio de Friends. */
export interface ConteudoDosCreditos {
  /** Cada linha: a função e quem a fez. */
  linhas: { funcao: string; nomes: string[] }[];
  /** A última frase da página: "Isso é tudo." */
  fim: string;
}

/** O Mural: as polaroides coladas e o visor de câmera digital que amplia cada uma. */
export interface ConteudoDoMural {
  /** As fotos aparecem nesta ordem. A colagem se monta sozinha a partir dela. */
  fotos: FotoDoMural[];
  textos: {
    /** O nome do visor de câmera digital, para leitores de tela. */
    visor: string;
    anterior: string;
    proxima: string;
    fechar: string;
    /** Antes do nome do fotógrafo, no crédito de uma foto provisória: "Foto de". */
    creditoAntes: string;
    /** Depois do nome do fotógrafo: "no Unsplash". */
    creditoDepois: string;
  };
}

export interface FotoDoMural {
  /** Nome curto e único da foto. A rotação e o deslocamento dela na colagem saem dele. */
  id: string;
  /**
   * O endereço da imagem. Uma foto do próprio site fica em `public/mural/` e vai como
   * `/mural/nome.jpg`. Do Unsplash, sem `?`: o site pede o tamanho e o formato certos.
   */
  origem: string;
  /** O que a foto mostra, para leitores de tela. */
  descricao: string;
  /** Fotos de destaque saem maiores na colagem. */
  destaque?: boolean;
  /** A Legenda, escrita pelo Autor. Sem ela, o visor não mostra nada no lugar. */
  legenda?: string;
  /** Quando a foto foi tirada, `AAAA-MM-DD`. Só com ela aparece a data laranja. */
  data?: string;
  /** Quem fez a foto provisória. As fotos reais não têm crédito. */
  credito?: { autor: string; endereco: string };
}

/** O Player: o MP4 de 2008 em cuja tela passam os clipes das Faixas. */
export interface ConteudoDoPlayer {
  /** A Playlist: as Faixas aparecem e tocam nesta ordem. */
  playlist: Faixa[];
  /** O endereço da playlist "Dhu Faz" no Spotify. Vazio, o adesivo não aparece. */
  spotify: string;
  textos: {
    /** A marca impressa no corpo do aparelho. */
    marca: string;
    /** O que a tela mostra antes do primeiro play. */
    fachada: string;
    carregando: string;
    tocar: string;
    pausar: string;
    anterior: string;
    proxima: string;
    /** O botão que sorteia uma Faixa. */
    aleatorio: string;
    progresso: string;
    playlist: string;
    /** A marca ao lado de uma Faixa cujo vídeo não pode ser incorporado. */
    indisponivel: string;
    nenhumaDisponivel: string;
    semYouTube: string;
    /** O aviso honesto de que o YouTube pode mostrar anúncios. */
    avisoDeAnuncios: string;
    adesivoDoSpotify: string;
  };
}

export interface Faixa {
  /** O id do vídeo no YouTube: o que vem depois de `watch?v=`. */
  video: string;
  titulo: string;
  artista: string;
}

/**
 * O Contador: "Dhuzinha faz 27" que vira "Dhuzinha faz quase 23". As duas idades
 * têm dois dígitos e a mesma dezena, porque só o último dígito se mexe.
 */
export interface ConteudoDoContador {
  nome: string;
  verbo: string;
  quase: string;
  /** A idade em que o Giro trava. */
  idadeDoGiro: number;
  /** A idade depois da Correção. */
  idadeCorrigida: number;
  /** O nome, para leitores de tela, do toque no número que repete a sequência. */
  repetir: string;
  tempos: TemposDoContador;
}

/**
 * O ritmo da sequência do Contador. Durações e pausas em segundos; os campos com
 * "Fracao" são frações da duração da troca 7→3. As curvas usam os nomes do GSAP.
 */
export interface TemposDoContador {
  entradaDuracao: number;
  entradaEase: string;
  /** Intervalo entre uma palavra e outra, como fração da duração da entrada. */
  entradaEscalonamentoFracao: number;
  /** Quanto o número demora a entrar depois da primeira palavra. */
  entradaNumeroAtraso: number;
  atrasoGiro: number;
  giroDuracao: number;
  /** Voltas completas (0 a 9) antes de travar. */
  voltas: number;
  giroEase: string;
  /** Intensidade do desfoque de movimento do rolo (0 desliga). */
  giroDesfoque: number;
  pausaTrava: number;
  acendeDuracao: number;
  acendeEase: string;
  /** Quanto o número cresce no pulo do Acerto (0.07 = 7%). */
  puloEscala: number;
  puloDuracao: number;
  puloEase: string;
  brilhoDuracao: number;
  brilhoEase: string;
  piscadas: number;
  piscadaDuracao: number;
  /** Fração de cada piscada em que o número fica aceso antes de apagar. */
  piscadaAcesaFracao: number;
  /** Fração de cada piscada gasta ao apagar e ao reacender: pequena, para ser seco. */
  piscadaCorteFracao: number;
  pausaTroca: number;
  trocaDuracao: number;
  /** O 7 balança para trás. */
  balancoFracao: number;
  balancoEase: string;
  /** O 7 cai. */
  quedaFracao: number;
  quedaEase: string;
  /** Quando o 7 começa a sumir, e quanto leva. */
  sumicoAtrasoFracao: number;
  sumicoFracao: number;
  /** Quando o 3 começa a subir. */
  subidaAtrasoFracao: number;
  subidaFracao: number;
  subidaEase: string;
  /** Quando o "quase" começa a entrar. */
  quaseAtrasoFracao: number;
  quaseDuracao: number;
  quaseEase: string;
  /** Duração de cada letra do "quase" e intervalo entre elas, como frações de `quaseDuracao`. */
  quaseLetraFracao: number;
  quaseEscalonamentoFracao: number;
  retornoCorDuracao: number;
  /** A curva das mudanças de cor e do sumiço do 7. */
  corEase: string;
}
