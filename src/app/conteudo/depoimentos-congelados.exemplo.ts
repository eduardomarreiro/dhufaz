import type { DepoimentoCongelado } from './conteudo.model';

/**
 * Depoimentos congelados de exemplo, para o build de teste. As fotos não existem no
 * site: os testes as servem interceptando a rede.
 */
export const depoimentosCongelados: DepoimentoCongelado[] = [
  {
    id: 'exemplo-ana',
    nome: 'Ana de exemplo',
    texto: 'Primeiro Depoimento de exemplo, com foto.',
    foto: '/depoimentos/exemplo-ana.jpg',
  },
  {
    id: 'exemplo-beto',
    nome: 'Beto de exemplo',
    texto: 'Segundo Depoimento de exemplo, sem foto.',
  },
  {
    id: 'exemplo-carla',
    nome: 'Carla de exemplo',
    texto:
      'Terceiro Depoimento de exemplo, com foto e um texto mais comprido, que contorna a ' +
      '3×4 colada no canto da página.\nE uma segunda linha.',
    foto: '/depoimentos/exemplo-carla.jpg',
  },
];
