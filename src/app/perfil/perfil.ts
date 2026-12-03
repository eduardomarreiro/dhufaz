import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { CONTEUDO } from '../conteudo/conteudo.token';
import { CartaoDeTitulo } from './cartao-de-titulo';
import { Ceu } from './ceu';
import { SECOES } from './secoes';

/**
 * O Perfil da Dhu: o Céu ao fundo e as seções na ordem combinada, cada uma aberta
 * pelo seu cartão de título. Por enquanto as seções ainda estão vazias.
 */
@Component({
  selector: 'dhu-perfil',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CartaoDeTitulo, Ceu],
  templateUrl: './perfil.html',
  styleUrl: './perfil.css',
  host: {
    '[style.--secoes-na-coluna-principal]': 'secoesNaColunaPrincipal',
  },
})
export class Perfil {
  private readonly conteudoDoPerfil = inject(CONTEUDO).perfil;

  protected readonly tituloDaPagina = this.conteudoDoPerfil.tituloDaPagina;
  protected readonly cartoes = this.conteudoDoPerfil.cartoesDeTitulo;
  protected readonly secoes = SECOES;
  protected readonly secoesNaColunaPrincipal = SECOES.filter((secao) => !secao.lateral).length;

  constructor() {
    inject(Title).setTitle(this.tituloDaPagina);
  }
}
