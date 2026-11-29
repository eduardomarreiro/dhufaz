import { Page } from '@playwright/test';

const URL_DA_API = 'https://www.youtube.com/iframe_api';

/** Quanto dura qualquer vídeo no YouTube simulado, em segundos. */
export const DURACAO_SIMULADA = 200;

export interface RegistroDoYouTube {
  /** Os vídeos que a página mandou carregar, na ordem. */
  carregados: string[];
  tocando: boolean;
  /** As opções com que o player foi criado. */
  opcoes: Record<string, unknown>;
}

export interface YouTubeSimulado {
  /** Os endereços de qualquer serviço do YouTube que a página pediu. */
  pedidos: string[];
  registro(): Promise<RegistroDoYouTube>;
  /** O vídeo atual chega ao segundo dado. */
  irPara(segundo: number): Promise<void>;
  /** O vídeo atual chega ao fim. */
  terminar(): Promise<void>;
  /** O YouTube volta ao normal nos próximos carregamentos. */
  religar(): void;
}

export interface OpcoesDoYouTube {
  /** Vídeos que respondem com erro: id → código da IFrame API (101, 150…). */
  erros?: Record<string, number>;
  /** O script da API falha, como sem internet. */
  semApi?: boolean;
  /** Só a primeira parte da API chega, como quando o resto dela se perde no caminho. */
  apiPelaMetade?: boolean;
  /** O primeiro player é criado, mas o YouTube nunca avisa que ele ficou pronto. */
  semPronto?: boolean;
}

/**
 * Intercepta a rede e faz o papel do YouTube: serve um substituto da IFrame API,
 * com um `YT.Player` que cria um iframe vazio e anota o que o site pede.
 * Chame antes de abrir a página.
 */
export async function simularYouTube(
  page: Page,
  opcoes: OpcoesDoYouTube = {},
): Promise<YouTubeSimulado> {
  const pedidos: string[] = [];
  let semApi = opcoes.semApi ?? false;
  let pelaMetade = opcoes.apiPelaMetade ?? false;

  await page.route(/^https:\/\/([\w-]+\.)*(youtube(-nocookie)?\.com|ytimg\.com)\//, (rota) => {
    const endereco = rota.request().url();
    pedidos.push(endereco);
    if (endereco !== URL_DA_API) return rota.abort();
    if (semApi) return rota.abort('internetdisconnected');
    const argumentos = [opcoes.erros ?? {}, DURACAO_SIMULADA, opcoes.semPronto ?? false];
    return rota.fulfill({
      contentType: 'text/javascript',
      body: pelaMetade
        ? 'window.YT ??= { loading: 1 };'
        : // Como a API de verdade: se ela já se diz carregando, não faz nada.
          `if (!window.YT?.loading) (${apiSimulada})(...${JSON.stringify(argumentos)});`,
    });
  });

  const comandar = (comando: 'irPara' | 'terminar', valor = 0) =>
    page.evaluate(
      ([nome, numero]) =>
        (window as unknown as Janela).youtubeSimulado[nome as 'irPara'](numero as number),
      [comando, valor] as const,
    );

  return {
    pedidos,
    registro: () =>
      page.evaluate(() => {
        const simulado = (window as unknown as Partial<Janela>).youtubeSimulado;
        return simulado ? { ...simulado.registro } : { carregados: [], tocando: false, opcoes: {} };
      }),
    irPara: (segundo) => comandar('irPara', segundo),
    terminar: () => comandar('terminar'),
    religar: () => {
      semApi = false;
      pelaMetade = false;
    },
  };
}

interface Janela {
  youtubeSimulado: {
    registro: RegistroDoYouTube;
    irPara(segundo: number): void;
    terminar(): void;
  };
}

/** Roda dentro da página: não pode usar nada de fora do próprio corpo. */
function apiSimulada(erros: Record<string, number>, duracao: number, semPronto: boolean): void {
  const janela = window as unknown as Record<string, any>;
  const registro = { carregados: [] as string[], tocando: false, opcoes: {} };
  const estados = { UNSTARTED: -1, ENDED: 0, PLAYING: 1, PAUSED: 2, BUFFERING: 3, CUED: 5 };
  let posicao = 0;
  let playersMudos = semPronto ? 1 : 0;

  class Player {
    private readonly iframe = document.createElement('iframe');

    constructor(
      alvo: HTMLElement,
      private readonly opcoes: any,
    ) {
      const { events, ...resto } = opcoes;
      registro.opcoes = resto;
      this.iframe.title = 'vídeo simulado';
      this.iframe.style.cssText = 'display:block;border:0;width:100%;height:100%';
      alvo.replaceWith(this.iframe);
      janela['youtubeSimulado'] = {
        registro,
        irPara: (segundo: number) => (posicao = segundo),
        terminar: () => this.mudar(estados.ENDED),
      };
      if (playersMudos-- > 0) return;
      setTimeout(() => {
        this.carregar(opcoes.videoId);
        events.onReady({ target: this });
      });
    }

    loadVideoById(videoId: string) {
      this.carregar(videoId);
      this.playVideo();
    }

    playVideo() {
      setTimeout(() => {
        if (!erros[registro.carregados.at(-1)!]) this.mudar(estados.PLAYING);
      });
    }

    pauseVideo() {
      this.mudar(estados.PAUSED);
    }

    getCurrentTime() {
      return posicao;
    }

    getDuration() {
      return duracao;
    }

    destroy() {
      this.iframe.remove();
    }

    private carregar(videoId: string) {
      registro.carregados.push(videoId);
      registro.tocando = false;
      posicao = 0;
      if (erros[videoId]) {
        setTimeout(() => this.opcoes.events.onError({ target: this, data: erros[videoId] }));
      }
    }

    private mudar(estado: number) {
      registro.tocando = estado === estados.PLAYING;
      this.opcoes.events.onStateChange({ target: this, data: estado });
    }
  }

  janela['YT'] = { Player, PlayerState: estados };
  janela['onYouTubeIframeAPIReady']?.();
}
