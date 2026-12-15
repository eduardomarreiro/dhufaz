import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  input,
  output,
  viewChild,
} from '@angular/core';
import { ConteudoDoMural, FotoDoMural } from '../conteudo/conteudo.model';
import { Deslize } from '../deslize/deslize';
import { ImagemResponsiva } from './imagem';

export type FotoNoVisor = FotoDoMural & { imagem: ImagemResponsiva };

/**
 * O visor de câmera digital de 2006 que amplia uma foto do Mural: numeração "N/M",
 * data laranja no canto e botões no corpo da câmera. Navega com os botões, deslizando
 * o dedo na tela ou com as setas; o Esc fecha (é um `<dialog>` modal).
 */
@Component({
  selector: 'dhu-visor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Deslize],
  templateUrl: './visor.html',
  styleUrl: './visor.css',
})
export class Visor {
  readonly fotos = input.required<readonly FotoNoVisor[]>();
  /** A posição da foto aberta; `null` com o visor fechado. */
  readonly posicao = input.required<number | null>();
  readonly textos = input.required<ConteudoDoMural['textos']>();

  readonly navegar = output<1 | -1>();
  readonly fechar = output<void>();

  private readonly dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');

  protected readonly foto = computed(() => {
    const posicao = this.posicao();
    return posicao === null ? undefined : this.fotos()[posicao];
  });
  protected readonly numeracao = computed(
    () => `${doisDigitos((this.posicao() ?? 0) + 1)}/${doisDigitos(this.fotos().length)}`,
  );
  protected readonly data = computed(() => dataDeCamera(this.foto()?.data));

  constructor() {
    afterRenderEffect(() => {
      const dialogo = this.dialogo().nativeElement;
      const aberto = this.posicao() !== null;
      if (aberto && !dialogo.open) dialogo.showModal();
      if (!aberto && dialogo.open) dialogo.close();
    });
  }

  protected teclar(evento: KeyboardEvent): void {
    if (evento.key === 'ArrowRight') this.navegar.emit(1);
    else if (evento.key === 'ArrowLeft') this.navegar.emit(-1);
    else return;
    evento.preventDefault();
  }

  /**
   * Todo fechamento passa pelo `<dialog>`: ele devolve o foco primeiro e só então
   * avisa (`close`), para o Mural pôr o foco na polaroide certa.
   */
  protected desligar(): void {
    this.dialogo().nativeElement.close();
  }
}

function doisDigitos(numero: number): string {
  return String(numero).padStart(2, '0');
}

/** `2019-01-15` vira `'19 01 15`, como as câmeras imprimiam no canto da foto. */
function dataDeCamera(data: string | undefined): string {
  const partes = data?.match(/^\d\d(\d\d)-(\d\d)-(\d\d)$/);
  return partes ? `'${partes[1]} ${partes[2]} ${partes[3]}` : '';
}
