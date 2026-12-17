import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { CONTEUDO } from '../conteudo/conteudo.token';
import { QuartaRosa } from '../easter-eggs/quarta-rosa';
import { Intro } from '../intro/intro';
import { BotaoDeSom } from '../som/botao-de-som';
import { Ceu } from './ceu';
import { ConteudoDoPerfil } from './conteudo-do-perfil';

/**
 * O Perfil da Dhu: o Céu ao fundo, a Intro como porta de entrada e depois o conteúdo
 * completo carregado sob demanda via `@defer` com `prefetch on immediate`.
 */
@Component({
  selector: 'dhu-perfil',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BotaoDeSom, Ceu, ConteudoDoPerfil, Intro],
  templateUrl: './perfil.html',
  styleUrl: './perfil.css',
  host: {
    '[class.rosa]': 'quartaRosa.ativa()',
    '[class.ceu-aberto]': 'ceuAberto()',
  },
})
export class Perfil {
  private readonly conteudoDoPerfil = inject(CONTEUDO).perfil;
  protected readonly quartaRosa = inject(QuartaRosa);

  protected readonly tituloDaPagina = this.conteudoDoPerfil.tituloDaPagina;
  protected readonly cartoes = this.conteudoDoPerfil.cartoesDeTitulo;

  /** A Intro aparece a cada visita: é o toque nela que libera os sons. */
  protected readonly entrou = signal(false);
  /** Reflete o estado de abertura do Céu (Lumos) no host `<dhu-perfil>`. */
  protected readonly ceuAberto = signal(false);

  constructor() {
    inject(Title).setTitle(this.tituloDaPagina);
  }

  protected entrar(): void {
    this.entrou.set(true);
    scrollTo(0, 0);
  }
}
