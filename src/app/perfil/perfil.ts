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
import { NgComponentOutlet } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { CONTEUDO } from '../conteudo/conteudo.token';
import { AnuncioDoAcerto } from '../easter-eggs/anuncio-do-acerto';
import { Lumos } from '../easter-eggs/lumos';
import { MeteoroTocavel } from '../easter-eggs/meteoro-tocavel';
import { MuitasHorasDepois } from '../easter-eggs/muitas-horas-depois';
import { QuartaRosa } from '../easter-eggs/quarta-rosa';
import { Intro } from '../intro/intro';
import { LugarDoMapa, Mapa } from '../mapa/mapa';
import { BotaoDeSom } from '../som/botao-de-som';
import { CartaoDeTitulo } from './cartao-de-titulo';
import { Ceu } from './ceu';
import { SecaoDoPerfil } from './secao-do-perfil';
import { SECOES } from './secoes';

/**
 * O Perfil da Dhu: o Céu ao fundo, a Intro como porta de entrada e depois as seções
 * na ordem combinada, cada uma aberta pelo seu cartão de título.
 */
@Component({
  selector: 'dhu-perfil',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AnuncioDoAcerto,
    BotaoDeSom,
    CartaoDeTitulo,
    Ceu,
    Intro,
    Lumos,
    Mapa,
    MeteoroTocavel,
    MuitasHorasDepois,
    NgComponentOutlet,
    SecaoDoPerfil,
  ],
  templateUrl: './perfil.html',
  styleUrl: './perfil.css',
  host: {
    '[style.--secoes-na-coluna-principal]': 'secoesNaColunaPrincipal',
    '[class.rosa]': 'quartaRosa.ativa()',
    '[class.ceu-aberto]': 'ceuAberto()',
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
  protected readonly lugares: readonly LugarDoMapa[] = SECOES.map((secao) => ({
    id: secao.id,
    nome: this.cartoes[secao.cartao],
    numero: secao.numero,
  }));
  protected readonly secoesNaColunaPrincipal = SECOES.filter((secao) => !secao.lateral).length;

  /** A Intro aparece a cada visita: é o toque nela que libera os sons. */
  protected readonly entrou = signal(false);
  /** Quando o Lumos precisa abrir o Céu para a frase não cobrir conteúdo. */
  protected readonly ceuAberto = signal(false);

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
