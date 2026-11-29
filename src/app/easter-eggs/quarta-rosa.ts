import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { CONTEUDO } from '../conteudo/conteudo.token';
import { QUARTA, Relogio, diaDaSemanaNoSite } from '../relogio/relogio';
import { RegistroDeEasterEggs } from './registro';

/**
 * A Quarta rosa (Meninas Malvadas): às quartas, no fuso do site, o Perfil fica rosa
 * sozinho. Em qualquer dia, o adesivo "nas quartas usamos rosa" deixa o site rosa por
 * um momento. As duas coisas contam como o Easter egg encontrado.
 */
@Injectable({ providedIn: 'root' })
export class QuartaRosa {
  private readonly relogio = inject(Relogio);
  private readonly registro = inject(RegistroDeEasterEggs);
  private readonly duracaoMs = inject(CONTEUDO).easterEggs.quartaRosa.duracao * 1000;
  private readonly peloAdesivo = signal(false);
  private desligar?: ReturnType<typeof setTimeout>;

  readonly ehQuarta = computed(() => diaDaSemanaNoSite(this.relogio.agora()) === QUARTA);
  /** Se o site está rosa agora. */
  readonly ativa = computed(() => this.ehQuarta() || this.peloAdesivo());

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.desligar));
  }

  /** A Dhu está no Perfil: se for quarta, ela encontrou o rosa. */
  conferirAQuarta(): void {
    if (this.ehQuarta()) this.registro.encontrar('quartaRosa');
  }

  /** O adesivo: rosa por um momento, em qualquer dia. */
  colarOAdesivo(): void {
    this.peloAdesivo.set(true);
    this.registro.encontrar('quartaRosa');
    clearTimeout(this.desligar);
    this.desligar = setTimeout(() => this.peloAdesivo.set(false), this.duracaoMs);
  }
}
