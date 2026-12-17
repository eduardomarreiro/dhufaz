import { expect, test } from '@playwright/test';
import {
  inflarCaixa,
  ordenarRegioesNoCeu,
  regioesLivresNoCeu,
} from '../src/app/easter-eggs/espaco-no-ceu';
import type { Caixa } from '../src/app/perfil/por-cima-do-perfil';

const TELA: Caixa = { left: 0, top: 0, right: 440, bottom: 956 };
const MINIMO = { largura: 220, altura: 56 };

function cruzam(a: Caixa, b: Caixa): boolean {
  return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
}

test('inflarCaixa expande os quatro lados uniformemente', () => {
  expect(inflarCaixa({ left: 20, top: 30, right: 120, bottom: 80 }, 10)).toEqual({
    left: 10,
    top: 20,
    right: 130,
    bottom: 90,
  });
});

test('sem obstáculos devolve a própria tela', () => {
  expect(regioesLivresNoCeu(TELA, [], MINIMO)).toEqual([TELA]);
});

test('com um obstáculo no meio devolve apenas as faixas maximais acima e abaixo que cabem', () => {
  const obstaculo: Caixa = { left: 40, top: 300, right: 400, bottom: 500 };
  const livres = regioesLivresNoCeu(TELA, [obstaculo], MINIMO);

  expect(livres).toHaveLength(2);
  expect(livres).toContainEqual({ left: 0, top: 0, right: 440, bottom: 300 });
  expect(livres).toContainEqual({ left: 0, top: 500, right: 440, bottom: 956 });
  for (const regiao of livres) {
    expect(cruzam(regiao, obstaculo)).toBe(false);
  }
});

test('descarta faixas menores que o mínimo e poda sub-regiões contidas', () => {
  const obstaculos: Caixa[] = [
    { left: 0, top: 0, right: 440, bottom: 40 },
    { left: 0, top: 96, right: 440, bottom: 956 },
  ];
  const livres = regioesLivresNoCeu(TELA, obstaculos, MINIMO);
  expect(livres).toEqual([{ left: 0, top: 40, right: 440, bottom: 96 }]);

  // Um obstáculo grande que envolve tudo não deixa nenhuma região válida.
  expect(regioesLivresNoCeu(TELA, [{ left: -20, top: -20, right: 500, bottom: 1000 }], MINIMO)).toEqual(
    [],
  );

  // Com vários obstáculos sem alinhamento, nenhum retângulo retornado pode estar contido em outro.
  const multiplos: Caixa[] = [
    { left: 0, top: 0, right: 150, bottom: 250 },
    { left: 260, top: 200, right: 440, bottom: 380 },
    { left: 20, top: 600, right: 420, bottom: 720 },
  ];
  const maximais = regioesLivresNoCeu(TELA, multiplos, { largura: 100, altura: 50 });
  expect(maximais.length).toBeGreaterThan(0);
  for (let i = 0; i < maximais.length; i++) {
    for (const obs of multiplos) {
      expect(cruzam(maximais[i], obs)).toBe(false);
    }
    for (let j = 0; j < maximais.length; j++) {
      if (i === j) continue;
      const contido =
        maximais[j].left <= maximais[i].left &&
        maximais[j].top <= maximais[i].top &&
        maximais[j].right >= maximais[i].right &&
        maximais[j].bottom >= maximais[i].bottom;
      expect(contido).toBe(false);
    }
  }
});

test('ordenarRegioesNoCeu prioriza distância ao toque e desempata por área', () => {
  const topoPequeno: Caixa = { left: 0, top: 0, right: 240, bottom: 80 };
  const topoGrande: Caixa = { left: 0, top: 0, right: 440, bottom: 120 };
  const baseGrande: Caixa = { left: 0, top: 700, right: 440, bottom: 956 };

  // Ponto dentro de topoPequeno e topoGrande: ambos têm distância 0, vence a maior área.
  expect(ordenarRegioesNoCeu([topoPequeno, baseGrande, topoGrande], { x: 100, y: 40 })).toEqual([
    topoGrande,
    topoPequeno,
    baseGrande,
  ]);

  // Ponto perto da base: baseGrande vem primeiro.
  expect(ordenarRegioesNoCeu([topoGrande, baseGrande], { x: 200, y: 800 })).toEqual([
    baseGrande,
    topoGrande,
  ]);

  // Sem ponto de referência: maior área primeiro.
  expect(ordenarRegioesNoCeu([topoPequeno, topoGrande, baseGrande])).toEqual([
    baseGrande,
    topoGrande,
    topoPequeno,
  ]);
});
