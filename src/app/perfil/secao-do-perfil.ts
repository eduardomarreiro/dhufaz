import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';
import { PosicaoDasSecoes, SecaoNaTela } from './posicao-das-secoes';

/**
 * Diz à `PosicaoDasSecoes` onde está o `<section>` de uma seção. Registra depois da
 * renderização: o site é pré-renderizado e só o navegador mede a tela.
 */
@Directive({ selector: '[dhuSecao]' })
export class SecaoDoPerfil {
  readonly secao = input.required<SecaoNaTela>({ alias: 'dhuSecao' });

  constructor() {
    const posicao = inject(PosicaoDasSecoes);
    const elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      destroyRef.onDestroy(posicao.registrar(this.secao(), elemento));
    });
  }
}
