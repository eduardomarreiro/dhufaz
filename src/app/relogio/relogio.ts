import { DestroyRef, Injectable, PLATFORM_ID, Signal, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export { ABERTURA_DO_PERFIL, FUSO_DO_SITE, QUARTA, diaDaSemanaNoSite } from './calendario';

const INTERVALO_MS = 1000;

/**
 * A única fonte de "agora" do site. Nenhum outro código chama `Date.now()`.
 * No navegador, `agora` avança a cada segundo; durante a pré-renderização, fica parado.
 */
@Injectable({ providedIn: 'root' })
export class Relogio {
  private readonly instante = signal(Date.now());

  /** Milissegundos desde a época Unix. */
  readonly agora: Signal<number> = this.instante.asReadonly();

  /**
   * Lê a hora agora mesmo, sem esperar o próximo segundo. Para quando o tempo pode ter
   * pulado: com a página em segundo plano, o navegador segura o intervalo.
   */
  atualizar(): number {
    this.instante.set(Date.now());
    return this.instante();
  }

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    const id = setInterval(() => this.instante.set(Date.now()), INTERVALO_MS);
    inject(DestroyRef).onDestroy(() => clearInterval(id));
  }
}
