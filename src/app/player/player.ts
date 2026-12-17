import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { CONTEUDO } from '../conteudo/conteudo.token';
import { sorteada, vizinha } from './ordem';
import { Playlist } from './playlist';
import { relogioDaFaixa } from './tempo';
import { SituacaoDoVideo, Video, YouTube } from './youtube';

const INTERVALO_DO_PROGRESSO_MS = 250;

/**
 * O MP4 de 2008: o clipe da Faixa passa na tela do aparelho e todos os controles
 * ficam fora dele. O YouTube só é carregado no primeiro uso; até lá, há uma fachada.
 */
@Component({
  selector: 'dhu-player',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Playlist],
  templateUrl: './player.html',
  styleUrl: './player.css',
})
export class Player {
  private readonly conteudo = inject(CONTEUDO).player;
  private readonly youtube = inject(YouTube);
  private readonly tela = viewChild.required<ElementRef<HTMLElement>>('tela');

  protected readonly textos = this.conteudo.textos;
  protected readonly spotify = this.conteudo.spotify;
  protected readonly faixas = this.conteudo.playlist;

  protected readonly posicaoNaPlaylist = signal(0);
  protected readonly faixa = computed(() => this.faixas[this.posicaoNaPlaylist()]);
  private readonly indisponiveis = signal<ReadonlySet<string>>(new Set());
  protected readonly disponiveis = computed(() =>
    this.faixas.map((faixa) => !this.indisponiveis().has(faixa.video)),
  );
  protected readonly nenhumaDisponivel = computed(() => !this.disponiveis().includes(true));

  /** A fachada sai de cena no primeiro uso, para nunca ficar por cima do vídeo. */
  protected readonly estadoDaTela = signal<'fachada' | 'abrindo' | 'aberto'>('fachada');
  protected readonly tocando = signal(false);
  private readonly falhaAoAbrir = signal(false);
  protected readonly aviso = computed(() => {
    if (this.nenhumaDisponivel()) return this.textos.nenhumaDisponivel;
    return this.falhaAoAbrir() ? this.textos.semYouTube : '';
  });

  private readonly decorrido = signal(0);
  private readonly total = signal(0);
  protected readonly tempoDecorrido = computed(() => relogioDaFaixa(this.decorrido()));
  protected readonly tempoTotal = computed(() => relogioDaFaixa(this.total()));
  protected readonly porcentagem = computed(() =>
    this.total() ? Math.min(100, Math.round((this.decorrido() / this.total()) * 100)) : 0,
  );

  private video?: Video;
  private acompanhamento?: ReturnType<typeof setInterval>;
  private desmontado = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.desmontado = true;
      this.pararAcompanhamento();
      this.video?.fechar();
    });
  }

  protected alternar(): void {
    if (this.tocando()) this.video?.pausar();
    else if (this.faixaNaTela()) this.video!.tocar();
    else this.tocar(this.posicaoNaPlaylist());
  }

  protected pular(passo: 1 | -1): void {
    this.tocar(vizinha(this.posicaoNaPlaylist(), passo, this.disponiveis()));
  }

  protected sortear(): void {
    this.tocar(sorteada(this.posicaoNaPlaylist(), this.disponiveis(), Math.random()));
  }

  protected tocar(posicao: number | undefined): void {
    if (posicao === undefined) return;
    this.pararAcompanhamento();
    this.posicaoNaPlaylist.set(posicao);
    this.tocando.set(false);
    this.decorrido.set(0);
    this.total.set(0);
    if (this.video) this.video.carregar(this.faixa().video);
    else if (this.estadoDaTela() === 'fachada') void this.abrirVideo();
    // Abrindo: quando o vídeo ficar pronto, ele pega a Faixa escolhida por último.
  }

  private async abrirVideo(): Promise<void> {
    this.estadoDaTela.set('abrindo');
    this.falhaAoAbrir.set(false);
    let video: Video;
    try {
      video = await this.youtube.abrir(this.tela().nativeElement, this.faixa().video, {
        situacao: (nova) => this.aoMudar(nova),
        indisponivel: (videoId) => this.marcarIndisponivel(videoId),
      });
    } catch {
      this.estadoDaTela.set('fachada');
      this.falhaAoAbrir.set(true);
      return;
    }
    if (this.desmontado) return video.fechar();
    this.video = video;
    this.estadoDaTela.set('aberto');
    if (this.nenhumaDisponivel()) return;
    if (this.faixaNaTela()) video.tocar();
    else video.carregar(this.faixa().video);
  }

  private iniciarAcompanhamento(): void {
    if (this.acompanhamento !== undefined) return;
    this.acompanhamento = setInterval(() => this.medir(), INTERVALO_DO_PROGRESSO_MS);
  }

  private pararAcompanhamento(): void {
    if (this.acompanhamento === undefined) return;
    clearInterval(this.acompanhamento);
    this.acompanhamento = undefined;
  }

  private aoMudar(situacao: SituacaoDoVideo): void {
    if (situacao === 'terminou') {
      this.pararAcompanhamento();
      return this.pular(1);
    }
    const tocando = situacao === 'tocando';
    this.tocando.set(tocando);
    if (tocando) this.iniciarAcompanhamento();
    else this.pararAcompanhamento();
    this.medir();
  }

  private marcarIndisponivel(videoId: string): void {
    this.indisponiveis.update((antes) => new Set(antes).add(videoId));
    if (videoId !== this.faixa().video) return;
    this.pararAcompanhamento();
    this.tocando.set(false);
    this.pular(1);
  }

  private medir(): void {
    if (!this.faixaNaTela()) return;
    this.decorrido.set(Math.floor(this.video!.posicao()));
    this.total.set(Math.floor(this.video!.duracao()));
  }

  /** Se o vídeo aberto é o da Faixa atual. */
  private faixaNaTela(): boolean {
    return this.video?.atual() === this.faixa().video;
  }
}
