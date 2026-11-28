import { Conteudo } from './conteudo.model';

/**
 * Conteúdo de exemplo usado pelo build de teste (`npm run build:teste`), que o
 * coloca no lugar de `conteudo.ts`. Os testes dependem destes valores.
 */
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
  previa: {
    segredo: 'segredo-de-exemplo',
  },
};
