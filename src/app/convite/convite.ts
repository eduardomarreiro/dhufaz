import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { CONTEUDO } from '../conteudo/conteudo.token';
import { LIMITE_DO_NOME, LIMITE_DO_TEXTO } from '../depoimentos/depoimento';
import { DepoimentosNoSupabase } from '../depoimentos/depoimentos-no-supabase';
import { FotoIlegivel, reduzirFoto } from '../depoimentos/reduzir-foto';

type Envio = 'parado' | 'enviando' | 'salvo' | 'falhou' | 'foto-ilegivel';

/**
 * O Convite: onde um Convidado escreve um Depoimento para a Dhu. Só envia:
 * nunca mostra os Depoimentos dos outros.
 */
@Component({
  selector: 'dhu-convite',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './convite.html',
  styleUrl: './convite.css',
})
export class Convite {
  protected readonly textos = inject(CONTEUDO).convite;
  protected readonly limiteDoNome = LIMITE_DO_NOME;
  protected readonly limiteDoTexto = LIMITE_DO_TEXTO;
  private readonly depoimentos = inject(DepoimentosNoSupabase);

  /** A confirmação ou o aviso de erro, quando há um na página. */
  private readonly aviso = viewChild<ElementRef<HTMLElement>>('aviso');
  private readonly campoDaFoto = viewChild.required<ElementRef<HTMLInputElement>>('campoDaFoto');
  private readonly campoDoNome = viewChild.required<ElementRef<HTMLInputElement>>('campoDoNome');
  private readonly campoDoTexto =
    viewChild.required<ElementRef<HTMLTextAreaElement>>('campoDoTexto');

  protected readonly nome = signal('');
  protected readonly texto = signal('');
  private readonly foto = signal<File | null>(null);
  /** Endereço local da foto escolhida, para o Convidado conferir qual foi. */
  protected readonly amostraDaFoto = signal<string | null>(null);
  protected readonly envio = signal<Envio>('parado');
  private readonly tentouEnviar = signal(false);
  private readonly noNavegador = signal(false);

  protected readonly faltaNome = computed(() => this.tentouEnviar() && !this.nome().trim());
  protected readonly faltaTexto = computed(() => this.tentouEnviar() && !this.texto().trim());
  /** Antes de a página ganhar vida no navegador, um toque no botão não faria o certo. */
  protected readonly travado = computed(
    () => !this.noNavegador() || this.envio() === 'enviando' || this.envio() === 'salvo',
  );

  /** Mantido entre tentativas do mesmo Depoimento; some quando o Convidado muda algo. */
  private idDoDepoimento: string | null = null;

  constructor() {
    afterNextRender(() => this.noNavegador.set(true));
    // No celular o aviso nasce abaixo do botão, fora da tela: traz até o Convidado.
    effect(() => this.aviso()?.nativeElement.scrollIntoView({ block: 'nearest' }));
    inject(DestroyRef).onDestroy(() => this.trocarAmostra(null));
  }

  protected escreverNome(valor: string): void {
    this.nome.set(valor);
    this.idDoDepoimento = null;
  }

  protected escreverTexto(valor: string): void {
    this.texto.set(valor);
    this.idDoDepoimento = null;
  }

  protected escolherFoto(foto: File | null): void {
    this.foto.set(foto);
    this.trocarAmostra(foto);
    this.idDoDepoimento = null;
    if (this.envio() === 'foto-ilegivel') this.envio.set('parado');
  }

  protected tirarFoto(): void {
    this.campoDaFoto().nativeElement.value = '';
    this.escolherFoto(null);
  }

  protected async enviar(evento: Event): Promise<void> {
    evento.preventDefault();
    if (this.travado()) return;

    this.tentouEnviar.set(true);
    const nome = this.nome().trim();
    const texto = this.texto().trim();
    if (!nome || !texto) {
      (nome ? this.campoDoTexto() : this.campoDoNome()).nativeElement.focus();
      return;
    }

    this.envio.set('enviando');
    try {
      const arquivo = this.foto();
      const foto = arquivo ? await reduzirFoto(arquivo) : null;
      this.idDoDepoimento ??= crypto.randomUUID();
      await this.depoimentos.enviar({ id: this.idDoDepoimento, nome, texto, foto });
      this.envio.set('salvo');
    } catch (erro) {
      console.error(erro);
      this.envio.set(erro instanceof FotoIlegivel ? 'foto-ilegivel' : 'falhou');
    }
  }

  private trocarAmostra(foto: File | null): void {
    const anterior = this.amostraDaFoto();
    if (anterior) URL.revokeObjectURL(anterior);
    this.amostraDaFoto.set(foto && URL.createObjectURL(foto));
  }
}
