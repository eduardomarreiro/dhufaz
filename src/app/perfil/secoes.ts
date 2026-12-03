import { CartoesDeTitulo } from '../conteudo/conteudo.model';

/** Uma seção do Perfil: a âncora na página e a chave do seu cartão de título no conteúdo. */
export interface Secao {
  id: string;
  cartao: keyof CartoesDeTitulo;
  /** No desktop, a seção sai da coluna principal e fica fixa na coluna lateral. */
  lateral?: boolean;
}

/** As seções do Perfil, na ordem em que a Dhu as encontra rolando a página. */
export const SECOES: readonly Secao[] = [
  { id: 'intro', cartao: 'intro' },
  { id: 'contador', cartao: 'contador' },
  { id: 'quem-sou-eu', cartao: 'quemSouEu' },
  { id: 'mural', cartao: 'mural' },
  { id: 'player', cartao: 'player', lateral: true },
  { id: 'depoimentos', cartao: 'depoimentos' },
  { id: 'recado', cartao: 'recado' },
  { id: 'creditos', cartao: 'creditos' },
];
