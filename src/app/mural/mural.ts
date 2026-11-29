import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChildren,
} from '@angular/core';
import { CONTEUDO } from '../conteudo/conteudo.token';
import { posicaoNaColagem } from './colagem';
import { imagemResponsiva } from './imagem';
import { Visor } from './visor';

/**
 * O Mural: as fotos como polaroides numa colagem levemente girada e sobreposta.
 * Tocar numa delas a abre no visor de câmera digital.
 */
@Component({
  selector: 'dhu-mural',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Visor],
  templateUrl: './mural.html',
  styleUrl: './mural.css',
})
export class Mural {
  private readonly conteudo = inject(CONTEUDO).mural;
  private readonly botoes = viewChildren<ElementRef<HTMLButtonElement>>('polaroide');

  protected readonly textos = this.conteudo.textos;
  protected readonly fotos = this.conteudo.fotos.map((foto) => ({
    ...foto,
    imagem: imagemResponsiva(foto.origem),
    naColagem: posicaoNaColagem(foto.id),
  }));

  /** A foto aberta no visor; `null` com ele fechado. */
  protected readonly aberta = signal<number | null>(null);

  protected abrir(posicao: number): void {
    this.aberta.set(posicao);
  }

  protected navegar(passo: 1 | -1): void {
    const total = this.fotos.length;
    this.aberta.update((posicao) => (posicao === null ? null : (posicao + passo + total) % total));
  }

  /**
   * Ao fechar, o foco volta à polaroide da foto que estava no visor (que pode não ser
   * a que abriu). O `<dialog>` já devolveu o foco dele quando avisa que fechou.
   */
  protected fechar(): void {
    const posicao = this.aberta();
    if (posicao === null) return;
    this.aberta.set(null);
    this.botoes()[posicao]?.nativeElement.focus({ preventScroll: true });
  }
}
