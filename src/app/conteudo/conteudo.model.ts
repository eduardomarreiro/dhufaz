/**
 * Tudo o que o Autor personaliza no site. Os componentes nunca têm texto pessoal
 * escrito neles: leem daqui, via o token `CONTEUDO`.
 */
export interface Conteudo {
  contagemRegressiva: {
    /** Frase acima dos dígitos, por exemplo "Dhuzinha faz…". */
    titulo: string;
  };
  previa: {
    /**
     * Valor do parâmetro `?previa=` que libera o Perfil antes da data.
     * Não é segurança: só evita que a Dhu veja a surpresa por acaso.
     */
    segredo: string;
  };
}
