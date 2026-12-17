import {
  ChangeDetectionStrategy,
  Component,
  Injector,
  afterNextRender,
  effect,
  inject,
  output,
  signal,
  untracked,
} from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import { CONTEUDO } from '../conteudo/conteudo.token';
import { AnuncioDoAcerto } from '../easter-eggs/anuncio-do-acerto';
import { Lumos } from '../easter-eggs/lumos';
import { MeteoroTocavel } from '../easter-eggs/meteoro-tocavel';
import { MuitasHorasDepois } from '../easter-eggs/muitas-horas-depois';
import { QuartaRosa } from '../easter-eggs/quarta-rosa';
import { LugarDoMapa, Mapa } from '../mapa/mapa';
import { CartaoDeTitulo } from './cartao-de-titulo';
import { SecaoDoPerfil } from './secao-do-perfil';
import { SECOES } from './secoes';

/**
 * Todo o conteúdo do Perfil exibido após a Intro. Fica separado para o Angular
 * carregá-lo via `@defer` com `prefetch on immediate`, reduzindo o JS inicial.
 */
@Component({
  selector: 'dhu-conteudo-do-perfil',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AnuncioDoAcerto,
    CartaoDeTitulo,
    Lumos,
    Mapa,
    MeteoroTocavel,
    MuitasHorasDepois,
    NgComponentOutlet,
    SecaoDoPerfil,
  ],
  template: `
    <dhu-mapa [lugares]="lugares" />
    <dhu-anuncio-do-acerto />
    <dhu-muitas-horas-depois />
    <dhu-meteoro-tocavel />
    <dhu-lumos (ceuAberto)="aoAbrirCeu($event)" />
    <main class="perfil" aria-labelledby="perfil-titulo">
      @for (secao of secoes; track secao.id) {
        @let idDoTitulo = secao.id + '-titulo';
        <section
          class="secao"
          [class.lateral]="secao.lateral"
          [class.tem-video]="secao.lateral"
          [id]="secao.id"
          [attr.aria-labelledby]="idDoTitulo"
          [dhuSecao]="secao"
        >
          <dhu-cartao-de-titulo
            [texto]="cartoes[secao.cartao]"
            [idDoTitulo]="idDoTitulo"
            [numero]="secao.numero"
          />
          @for (componente of secao.componentes; track componente) {
            <ng-container [ngComponentOutlet]="componente" />
          }
        </section>
      }
    </main>
  `,
  styleUrl: './conteudo-do-perfil.css',
  host: {
    '[style.--secoes-na-coluna-principal]': 'secoesNaColunaPrincipal',
    '[class.ceu-aberto]': 'ceuAberto()',
  },
})
export class ConteudoDoPerfil {
  private readonly quartaRosa = inject(QuartaRosa);
  private readonly injector = inject(Injector);

  protected readonly cartoes = inject(CONTEUDO).perfil.cartoesDeTitulo;
  protected readonly secoes = SECOES;
  /** Os lugares do Mapa: as seções, com o título e o número dos seus cartões. */
  protected readonly lugares: readonly LugarDoMapa[] = SECOES.map((secao) => ({
    id: secao.id,
    nome: this.cartoes[secao.cartao],
    numero: secao.numero,
  }));
  protected readonly secoesNaColunaPrincipal = SECOES.filter((secao) => !secao.lateral).length;

  /** Quando o Lumos precisa abrir o Céu para a frase não cobrir conteúdo. */
  readonly ceuAbertoMudou = output<boolean>();
  protected readonly ceuAberto = signal(false);

  protected aoAbrirCeu(aberto: boolean): void {
    this.ceuAberto.set(aberto);
    this.ceuAbertoMudou.emit(aberto);
  }

  constructor() {
    // A quarta conta ao entrar e também se virar quarta com a Dhu no Perfil. Espera a
    // tela renderizar, para o anúncio do Acerto já existir.
    effect(() => {
      if (!this.quartaRosa.ehQuarta()) return;
      untracked(() =>
        afterNextRender(() => this.quartaRosa.conferirAQuarta(), { injector: this.injector }),
      );
    });
  }
}
