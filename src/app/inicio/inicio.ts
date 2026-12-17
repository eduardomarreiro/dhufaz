import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { RastreadorDeAcessos } from '../acessos/rastreador';
import { ContagemRegressiva } from '../contagem-regressiva/contagem-regressiva';
import { Perfil } from '../perfil/perfil';
import { PARAMETRO_DA_PREVIA, Previa } from '../previa/previa';
import { ABERTURA_DO_PERFIL, Relogio } from '../relogio/relogio';

/**
 * A raiz do site: decide entre a Contagem Regressiva e o Perfil.
 *
 * A decisão depende do relógio e do armazenamento do aparelho, então só
 * acontece no navegador: a página pré-renderizada sai vazia, para nunca
 * mostrar a coisa errada.
 */
@Component({
  selector: 'dhu-inicio',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ContagemRegressiva, Perfil],
  template: `
    @if (noNavegador()) {
      @if (perfilAberto()) {
        @defer (on immediate) {
          <dhu-perfil />
        }
      } @else {
        @defer (on immediate) {
          <dhu-contagem-regressiva />
        }
      }
    }
  `,
})
export class Inicio {
  private readonly relogio = inject(Relogio);
  private readonly previa = inject(Previa);
  private readonly rastreador = inject(RastreadorDeAcessos);
  private readonly rota = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly noNavegador = signal(false);
  protected readonly perfilAberto = computed(
    () => this.previa.liberada() || this.relogio.agora() >= ABERTURA_DO_PERFIL,
  );

  constructor() {
    afterNextRender(() => {
      this.verificarPrevia();
      this.noNavegador.set(true);
      this.rastreador.registrar(
        this.perfilAberto() ? 'perfil' : 'contagem-regressiva',
        this.previa.liberada(),
      );
    });
  }

  private verificarPrevia(): void {
    const segredo = this.rota.snapshot.queryParamMap.get(PARAMETRO_DA_PREVIA);
    this.previa.verificar(segredo);
    if (segredo !== null) {
      // Tira o segredo da barra de endereço, para ele não ficar à vista nem no histórico.
      void this.router.navigate([], {
        queryParams: { [PARAMETRO_DA_PREVIA]: null },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
    }
  }
}
