import { Injectable, inject, signal } from '@angular/core';
import { lembrado, lembrar } from '../aparelho/armazenamento';
import { CONTEUDO } from '../conteudo/conteudo.token';

/** Nome do parâmetro de URL que carrega o segredo da prévia. */
export const PARAMETRO_DA_PREVIA = 'previa';

const CHAVE_NO_APARELHO = 'dhufaz.previa';

/**
 * A prévia do Autor: um segredo na URL libera o Perfil antes da data e fica
 * lembrado no armazenamento local do aparelho. É só uma trava visual.
 */
@Injectable({ providedIn: 'root' })
export class Previa {
  private readonly segredo = inject(CONTEUDO).previa.segredo;
  private readonly liberadaAqui = signal(false);

  readonly liberada = this.liberadaAqui.asReadonly();

  /**
   * Libera a prévia se `segredoRecebido` for o certo, ou se este aparelho já a
   * liberou antes. Só pode ser chamado no navegador.
   */
  verificar(segredoRecebido: string | null): void {
    if (segredoRecebido === this.segredo) {
      this.liberadaAqui.set(true);
      lembrar(CHAVE_NO_APARELHO, 'sim');
      return;
    }
    this.liberadaAqui.set(lembrado(CHAVE_NO_APARELHO) === 'sim');
  }
}
