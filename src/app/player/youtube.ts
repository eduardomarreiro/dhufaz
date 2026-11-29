import { Injectable } from '@angular/core';

/**
 * O único ponto do site que fala com o YouTube, pela IFrame Player API
 * (ver `docs/adr/0001`). Nada é pedido ao YouTube antes do primeiro `abrir`.
 */
const ENDERECO_DA_API = 'https://www.youtube.com/iframe_api';
/** Quanto o site espera o YouTube antes de desistir, em cada passo. */
const ESPERA_PELO_YOUTUBE_MS = 15_000;

/**
 * 2: id inválido; 5: o player não consegue reproduzir; 100: vídeo removido ou privado;
 * 101 e 150: o dono não deixa incorporar.
 */
const ERROS_SEM_VOLTA = [2, 5, 100, 101, 150];

export type SituacaoDoVideo = 'tocando' | 'pausado' | 'terminou';

export interface EventosDoVideo {
  situacao(nova: SituacaoDoVideo): void;
  /** O vídeo não pode tocar aqui nesta visita. */
  indisponivel(videoId: string): void;
}

/** O vídeo aberto na tela do Player. */
export interface Video {
  /** O id do vídeo que está na tela. */
  atual(): string;
  /** Troca o vídeo da tela e já o toca. */
  carregar(videoId: string): void;
  tocar(): void;
  pausar(): void;
  /** Quanto já passou, em segundos. */
  posicao(): number;
  /** A duração total, em segundos; 0 enquanto o YouTube não sabe. */
  duracao(): number;
  fechar(): void;
}

/** A parte da IFrame API que o site usa. */
interface PlayerDoYouTube {
  loadVideoById(videoId: string): void;
  playVideo(): void;
  pauseVideo(): void;
  getCurrentTime(): number;
  getDuration(): number;
  destroy(): void;
}

interface ApiDoYouTube {
  Player: new (alvo: HTMLElement, opcoes: object) => PlayerDoYouTube;
}

type JanelaComYouTube = Window & { YT?: ApiDoYouTube; onYouTubeIframeAPIReady?: () => void };

/** Os estados da IFrame API que interessam. Os de passagem (-1 e 3) são ignorados. */
const SITUACOES: Record<number, SituacaoDoVideo> = {
  0: 'terminou',
  1: 'tocando',
  2: 'pausado',
  5: 'pausado',
};

@Injectable({ providedIn: 'root' })
export class YouTube {
  private api?: Promise<ApiDoYouTube>;

  /**
   * Carrega a API (só na primeira vez) e põe o vídeo, parado, dentro de `tela`.
   * Falha se o YouTube não responder; chamar de novo tenta outra vez.
   */
  async abrir(tela: HTMLElement, videoId: string, eventos: EventosDoVideo): Promise<Video> {
    const api = await this.carregarApi();
    const alvo = tela.ownerDocument.createElement('div');
    tela.append(alvo);
    let naTela = videoId;
    return new Promise((pronto, falhou) => {
      const prazo = setTimeout(() => {
        player.destroy();
        tela.replaceChildren();
        falhou(new Error('O vídeo do YouTube não ficou pronto.'));
      }, ESPERA_PELO_YOUTUBE_MS);
      const player = new api.Player(alvo, {
        videoId,
        width: '100%',
        height: '100%',
        playerVars: { playsinline: 1, rel: 0, origin: location.origin },
        events: {
          onReady: () => {
            clearTimeout(prazo);
            pronto({
              atual: () => naTela,
              carregar: (novo) => {
                naTela = novo;
                player.loadVideoById(novo);
              },
              tocar: () => player.playVideo(),
              pausar: () => player.pauseVideo(),
              posicao: () => player.getCurrentTime() || 0,
              duracao: () => player.getDuration() || 0,
              fechar: () => player.destroy(),
            });
          },
          onStateChange: ({ data }: { data: number }) => {
            const situacao = SITUACOES[data];
            if (situacao) eventos.situacao(situacao);
          },
          onError: ({ data }: { data: number }) => {
            if (ERROS_SEM_VOLTA.includes(data)) eventos.indisponivel(naTela);
          },
        },
      });
    });
  }

  private carregarApi(): Promise<ApiDoYouTube> {
    this.api ??= new Promise<ApiDoYouTube>((pronta, falhou) => {
      const janela = window as JanelaComYouTube;
      if (janela.YT?.Player) return pronta(janela.YT);
      const script = document.createElement('script');
      const desistir = () => {
        clearTimeout(prazo);
        script.remove();
        // Uma API que chegou pela metade se diz "carregando" e ignoraria a nova tentativa.
        delete janela.YT;
        this.api = undefined;
        falhou(new Error('A IFrame API do YouTube não carregou.'));
      };
      const prazo = setTimeout(desistir, ESPERA_PELO_YOUTUBE_MS);
      janela.onYouTubeIframeAPIReady = () => {
        clearTimeout(prazo);
        pronta(janela.YT!);
      };
      script.src = ENDERECO_DA_API;
      script.onerror = desistir;
      document.head.append(script);
    });
    return this.api;
  }
}
