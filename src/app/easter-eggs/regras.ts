import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CONTEUDO } from '../conteudo/conteudo.token';
import { EASTER_EGGS } from './easter-eggs';
import { QuartaRosa } from './quarta-rosa';
import { RegistroDeEasterEggs } from './registro';
import { Sons } from '../som/sons';

/**
 * O cartão de Regras, no tom de Meninas Malvadas: uma dica por Easter egg e o placar
 * discreto "segredos encontrados: X/7". A regra de um Easter egg já encontrado ganha
 * o visto verde do Acerto. No canto, o adesivo "nas quartas usamos rosa" deixa o site
 * rosa por um momento (a Quarta rosa).
 */
@Component({
  selector: 'dhu-regras',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="cartao" aria-labelledby="regras-titulo">
      <h3 id="regras-titulo" class="titulo">{{ textos.regras.titulo }}</h3>
      <ol class="regras">
        @for (regra of regras(); track regra.easterEgg; let posicao = $index) {
          <li class="regra" [class.encontrada]="regra.encontrada">
            <span class="numero">{{ textos.regras.regra }} {{ posicao + 1 }}:</span>
            {{ regra.dica }}
            @if (regra.encontrada) {
              <span class="visto" aria-hidden="true">✓</span>
            }
          </li>
        }
      </ol>
      <button type="button" class="adesivo" (click)="colarOAdesivo()">
        {{ textos.quartaRosa.adesivo }}
      </button>
      <p class="placar" data-testid="placar">
        {{ textos.placar }}: {{ placar().encontrados }}/{{ placar().total }}
      </p>
    </section>
  `,
  styles: `
    /* As Regras ficam logo depois da piada do Contador, avisando que há Easter eggs. */
    :host {
      display: block;
      width: min(100%, 34rem);
      margin: 0.5rem auto 0;
    }

    .cartao {
      position: relative;
      padding: 1.25rem 1.3rem 1rem;
      border: 1px solid rgb(239 230 255 / 0.16);
      border-radius: 0.9rem;
      background: rgb(23 11 61 / 0.55);
      box-shadow:
        inset 0 1px 0 rgb(244 241 255 / 0.12),
        0 1.5rem 3rem -1.5rem rgb(0 0 0 / 0.6);
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
      text-align: left;
      transform: rotate(-1.2deg);
    }

    .titulo {
      margin: 0 0 0.6rem;
      font-family: var(--fonte-display);
      font-style: italic;
      font-weight: 400;
      font-size: 2rem;
      line-height: 1;
      background: var(--holografico);
      background-clip: text;
      -webkit-background-clip: text;
      color: transparent;
    }

    .regras {
      display: grid;
      gap: 0.55rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .regra {
      font-size: 1rem;
      line-height: 1.4;
      overflow-wrap: break-word;
    }

    .numero,
    .placar {
      font: 600 0.7rem/1.2 var(--fonte-texto);
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--texto-suave);
    }

    .encontrada {
      color: var(--texto-suave);
    }

    .visto {
      margin-left: 0.3rem;
      font-weight: 700;
      color: var(--acerto);
    }

    /* O adesivo colado torto no canto do cartão, no rosa reservado à Quarta. */
    .adesivo {
      position: absolute;
      top: -1.1rem;
      right: -0.4rem;
      min-height: 2.75rem;
      max-width: 9rem;
      padding: 0.4rem 0.75rem;
      border: 2px solid #fff;
      border-radius: 999px;
      background: var(--quarta);
      box-shadow: 0 0.4rem 0.9rem rgb(0 0 0 / 0.35);
      color: #fff;
      font: 700 0.7rem/1.15 var(--fonte-texto);
      text-transform: lowercase;
      cursor: pointer;
      transform: rotate(7deg);
    }

    .adesivo:active {
      transform: rotate(7deg) scale(0.95);
    }

    .adesivo:focus-visible {
      outline: 2px solid var(--cromo-claro);
      outline-offset: 3px;
    }

    .placar {
      margin: 1rem 0 0;
      padding-top: 0.7rem;
      border-top: 1px dashed rgb(239 230 255 / 0.14);
      font-variant-numeric: tabular-nums;
    }
  `,
})
export class Regras {
  protected readonly textos = inject(CONTEUDO).easterEggs;
  private readonly registro = inject(RegistroDeEasterEggs);
  private readonly quartaRosa = inject(QuartaRosa);
  private readonly sons = inject(Sons);

  protected readonly placar = this.registro.placar;
  protected readonly regras = computed(() =>
    EASTER_EGGS.map((easterEgg) => ({
      easterEgg,
      dica: this.textos.regras.dicas[easterEgg],
      encontrada: this.registro.encontrados().has(easterEgg),
    })),
  );

  protected colarOAdesivo(): void {
    this.sons.clicar();
    this.quartaRosa.colarOAdesivo();
  }
}
