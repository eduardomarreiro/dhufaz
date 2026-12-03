/**
 * Tudo o que o Autor personaliza no site. Os componentes nunca têm texto pessoal
 * escrito neles: leem daqui, via o token `CONTEUDO`.
 */
export interface Conteudo {
  contagemRegressiva: {
    /** Frase acima dos dígitos, por exemplo "Dhuzinha faz…". */
    titulo: string;
  };
  /** A página onde os Convidados escrevem os Depoimentos. */
  convite: {
    titulo: string;
    /** Parágrafos de abertura: para quem é, o prazo e que é surpresa. */
    apresentacao: string[];
    rotulos: { nome: string; texto: string; foto: string; opcional: string; tirarFoto: string };
    botao: { enviar: string; enviando: string; enviado: string; tentarDeNovo: string };
    faltaNome: string;
    faltaTexto: string;
    fotoIlegivel: string;
    /** O que o Convidado lê depois que o Depoimento foi salvo. */
    confirmacao: { titulo: string; texto: string };
    /** Mensagem amigável quando o envio falha. */
    falhaNoEnvio: string;
  };
  perfil: {
    /** O título da aba do navegador quando o Perfil está aberto. */
    tituloDaPagina: string;
    /** O cartão de título, no estilo "Aquele em que…", que abre cada seção do Perfil. */
    cartoesDeTitulo: CartoesDeTitulo;
  };
  previa: {
    /**
     * Valor do parâmetro `?previa=` que libera o Perfil antes da data.
     * Não é segurança: só evita que a Dhu veja a surpresa por acaso.
     */
    segredo: string;
  };
}

/** Um texto por seção do Perfil. A ordem das seções fica em `perfil/secoes.ts`. */
export interface CartoesDeTitulo {
  intro: string;
  contador: string;
  quemSouEu: string;
  mural: string;
  player: string;
  depoimentos: string;
  recado: string;
  creditos: string;
}
