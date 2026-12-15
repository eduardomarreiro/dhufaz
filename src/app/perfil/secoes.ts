import { Type } from '@angular/core';
import { Agenda } from '../agenda/agenda';
import { CartoesDeTitulo } from '../conteudo/conteudo.model';
import { Contador } from '../contador/contador';
import { Creditos } from '../creditos/creditos';
import { Regras } from '../easter-eggs/regras';
import { Mural } from '../mural/mural';
import { Player } from '../player/player';
import { QuemSouEu } from '../quem-sou-eu/quem-sou-eu';
import { Recado } from '../recado/recado';
import { SecaoNaTela } from './posicao-das-secoes';

/** Como uma seção é cadastrada: o que ela é e o que mora dentro dela. */
interface CadastroDeSecao {
  id: string;
  /** A chave do cartão de título no conteúdo. */
  cartao: keyof CartoesDeTitulo;
  /** O que vai dentro da seção, abaixo do cartão, nesta ordem. */
  componentes: readonly Type<unknown>[];
  /** No desktop, a seção sai da coluna principal e fica fixa na coluna lateral. */
  lateral?: boolean;
}

/** Uma seção do Perfil, já com a posição e o número do cartão. */
export interface Secao extends CadastroDeSecao, SecaoNaTela {
  /** O número de episódio do cartão, com dois dígitos. */
  numero: string;
}

/**
 * As seções do Perfil, na ordem em que a Dhu as encontra rolando a página. A Intro
 * não está aqui: ela é a tela de entrada, o episódio 01, visto antes delas. Uma seção
 * nova é só mais um cadastro aqui (e o texto do seu cartão no conteúdo).
 */
const CADASTRO: readonly CadastroDeSecao[] = [
  { id: 'contador', cartao: 'contador', componentes: [Contador, Regras] },
  { id: 'quem-sou-eu', cartao: 'quemSouEu', componentes: [QuemSouEu] },
  { id: 'mural', cartao: 'mural', componentes: [Mural] },
  { id: 'player', cartao: 'player', componentes: [Player], lateral: true },
  { id: 'depoimentos', cartao: 'depoimentos', componentes: [Agenda] },
  { id: 'recado', cartao: 'recado', componentes: [Recado] },
  { id: 'creditos', cartao: 'creditos', componentes: [Creditos] },
];

/** A Intro é o episódio 01; a primeira seção é a 02. */
const PRIMEIRO_NUMERO = 2;

export const SECOES: readonly Secao[] = CADASTRO.map((cadastro, posicao) => ({
  ...cadastro,
  posicao,
  numero: String(posicao + PRIMEIRO_NUMERO).padStart(2, '0'),
}));
