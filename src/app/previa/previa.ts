import { Injectable, inject, signal } from '@angular/core';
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
      gravarNoAparelho();
      return;
    }
    this.liberadaAqui.set(lerDoAparelho());
  }
}

function gravarNoAparelho(): void {
  try {
    localStorage.setItem(CHAVE_NO_APARELHO, 'sim');
  } catch {
    // Sem armazenamento (modo privado antigo, cota cheia): vale só nesta visita.
  }
}

function lerDoAparelho(): boolean {
  try {
    return localStorage.getItem(CHAVE_NO_APARELHO) === 'sim';
  } catch {
    return false;
  }
}
