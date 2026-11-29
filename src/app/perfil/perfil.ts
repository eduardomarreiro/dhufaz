import {
  ChangeDetectionStrategy,
  Component,
  Injector,
  afterNextRender,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Agenda } from '../agenda/agenda';
import { Contador } from '../contador/contador';
import { Creditos } from '../creditos/creditos';
import { CONTEUDO } from '../conteudo/conteudo.token';
import { AnuncioDoAcerto } from '../easter-eggs/anuncio-do-acerto';
import { Lumos } from '../easter-eggs/lumos';
import { MeteoroTocavel } from '../easter-eggs/meteoro-tocavel';
import { MuitasHorasDepois } from '../easter-eggs/muitas-horas-depois';
import { QuartaRosa } from '../easter-eggs/quarta-rosa';
import { Regras } from '../easter-eggs/regras';
import { Intro } from '../intro/intro';
import { LugarDoMapa, Mapa } from '../mapa/mapa';
import { Mural } from '../mural/mural';
import { Player } from '../player/player';
import { QuemSouEu } from '../quem-sou-eu/quem-sou-eu';
import { Recado } from '../recado/recado';
import { BotaoDeSom } from '../som/botao-de-som';
import { CartaoDeTitulo } from './cartao-de-titulo';
import { Ceu } from './ceu';
import { SECOES } from './secoes';

/**
 * O Perfil da Dhu: o Céu ao fundo, a Intro como porta de entrada e depois as seções
 * na ordem combinada, cada uma aberta pelo seu cartão de título.
 */
@Component({
  selector: 'dhu-perfil',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    Agenda,
    AnuncioDoAcerto,
    BotaoDeSom,
    CartaoDeTitulo,
    Ceu,
    Contador,
    Creditos,
    Intro,
    Lumos,
    Mapa,
    MeteoroTocavel,
    MuitasHorasDepois,
    Mural,
    Player,
    QuemSouEu,
    Recado,
    Regras,
  ],
  templateUrl: './perfil.html',
  styleUrl: './perfil.css',
  host: {
    '[style.--secoes-na-coluna-principal]': 'secoesNaColunaPrincipal',
    '[class.rosa]': 'quartaRosa.ativa()',
  },
})
export class Perfil {
  private readonly conteudoDoPerfil = inject(CONTEUDO).perfil;
  protected readonly quartaRosa = inject(QuartaRosa);
  private readonly injector = inject(Injector);

  protected readonly tituloDaPagina = this.conteudoDoPerfil.tituloDaPagina;
  protected readonly cartoes = this.conteudoDoPerfil.cartoesDeTitulo;
  protected readonly secoes = SECOES;
  /** Os lugares do Mapa: as seções, com o título e o número dos seus cartões. */
  protected readonly lugares: readonly LugarDoMapa[] = SECOES.map((secao, posicao) => ({
    id: secao.id,
    nome: this.cartoes[secao.cartao],
    numero: String(posicao + 2).padStart(2, '0'),
    lateral: secao.lateral,
  }));
  protected readonly secoesNaColunaPrincipal = SECOES.filter((secao) => !secao.lateral).length;

  /** A Intro aparece a cada visita: é o toque nela que libera os sons. */
  protected readonly entrou = signal(false);

  constructor() {
    inject(Title).setTitle(this.tituloDaPagina);
    // A quarta conta ao entrar e também se virar quarta com a Dhu no Perfil. Espera a
    // tela renderizar, para o anúncio do Acerto já existir.
    effect(() => {
      if (!this.entrou() || !this.quartaRosa.ehQuarta()) return;
      untracked(() =>
        afterNextRender(() => this.quartaRosa.conferirAQuarta(), { injector: this.injector }),
      );
    });
  }

  protected entrar(): void {
    this.entrou.set(true);
    scrollTo(0, 0);
  }
}
