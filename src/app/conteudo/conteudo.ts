import { Conteudo } from './conteudo.model';

/** Conteúdo real do site. Os testes usam `conteudo.exemplo.ts` no lugar deste. */
export const conteudo: Conteudo = {
  contagemRegressiva: {
    titulo: 'Dhuzinha faz…',
  },
  convite: {
    titulo: 'Escreva para a Dhu',
    apresentacao: [
      'Este é um presente de aniversário da Dhu, e o seu depoimento vai fazer parte dele.',
      'Escreva até 20/12.',
      'É surpresa: não conte nada para ela.',
    ],
    rotulos: {
      nome: 'Seu nome',
      texto: 'Seu depoimento',
      foto: 'Sua foto',
      opcional: '(opcional)',
      tirarFoto: 'Tirar a foto',
    },
    botao: {
      enviar: 'Enviar',
      enviando: 'Enviando…',
      enviado: 'Enviado',
      tentarDeNovo: 'Tentar de novo',
    },
    faltaNome: 'Escreva o seu nome.',
    faltaTexto: 'Escreva o seu depoimento.',
    fotoIlegivel: 'Não consegui abrir essa foto. Escolha outra ou envie sem foto.',
    confirmacao: {
      titulo: 'Depoimento salvo!',
      texto: 'Já está guardado, não precisa enviar de novo. E segredo, hein?',
    },
    falhaNoEnvio: 'Não consegui enviar agora. Confira a internet e tente de novo.',
  },
  perfil: {
    tituloDaPagina: 'Aquele em que a Dhu faz quase 23',
    cartoesDeTitulo: {
      intro: 'Aquele em que tudo começa',
      contador: 'Aquele em que a conta não fecha',
      quemSouEu: 'Aquele em que a Dhu se apresenta',
      mural: 'Aquele em que as fotos viram polaroides',
      player: 'Aquele em que a trilha sonora toca',
      depoimentos: 'Aquele em que todo mundo escreve na agenda',
      recado: 'Aquele em que fica um recado',
      creditos: 'Aquele em que sobem os créditos',
    },
  },
  previa: {
    segredo: 'hrQ0l5Swsk9K',
  },
};
