import type { Caixa } from '../perfil/por-cima-do-perfil';

export interface Ponto {
  x: number;
  y: number;
}

export interface TamanhoMinimo {
  largura: number;
  altura: number;
}

/** Expande a caixa em `folga` px para cada um dos quatro lados. */
export function inflarCaixa(caixa: Caixa, folga: number): Caixa {
  return {
    left: caixa.left - folga,
    top: caixa.top - folga,
    right: caixa.right + folga,
    bottom: caixa.bottom + folga,
  };
}

/**
 * Calcula todos os retângulos vazios maximais dentro de `tela` que não cruzam nenhum
 * retângulo em `ocupados` e atendem ao tamanho `minimo`.
 *
 * Módulo puro (sem DOM) para permitir verificação direta em testes de unidade.
 */
export function regioesLivresNoCeu(
  tela: Caixa,
  ocupados: readonly Caixa[],
  minimo: TamanhoMinimo,
): Caixa[] {
  if (!cabeNoMinimo(tela, minimo)) return [];

  let livres: Caixa[] = [tela];

  for (const bruto of ocupados) {
    const ocupado = recortar(bruto, tela);
    if (!ocupado) continue;

    let alterou = false;
    const proximos: Caixa[] = [];

    for (const r of livres) {
      if (!seCruzam(r, ocupado)) {
        proximos.push(r);
        continue;
      }
      alterou = true;
      const candidatos: Caixa[] = [
        { left: r.left, top: r.top, right: ocupado.left, bottom: r.bottom },
        { left: ocupado.right, top: r.top, right: r.right, bottom: r.bottom },
        { left: r.left, top: r.top, right: r.right, bottom: ocupado.top },
        { left: r.left, top: ocupado.bottom, right: r.right, bottom: r.bottom },
      ];
      for (const candidato of candidatos) {
        if (cabeNoMinimo(candidato, minimo)) proximos.push(candidato);
      }
    }

    if (!alterou) continue;
    livres = podarContidos(proximos);
    if (!livres.length) return [];
  }

  return livres;
}

/**
 * Ordena regiões livres: com `pertoDe`, pela menor distância do ponto à caixa
 * (0 quando o ponto está dentro), desempatando pela maior área; sem `pertoDe`,
 * apenas pela maior área.
 */
export function ordenarRegioesNoCeu(
  regioes: readonly Caixa[],
  pertoDe?: Ponto | null,
): Caixa[] {
  const copia = [...regioes];
  if (!pertoDe) {
    return copia.sort((a, b) => area(b) - area(a));
  }
  return copia.sort((a, b) => {
    const diferenca = distanciaQuadrada(a, pertoDe) - distanciaQuadrada(b, pertoDe);
    if (diferenca !== 0) return diferenca;
    return area(b) - area(a);
  });
}

function seCruzam(a: Caixa, b: Caixa): boolean {
  return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
}

function recortar(caixa: Caixa, limite: Caixa): Caixa | undefined {
  const left = Math.max(caixa.left, limite.left);
  const top = Math.max(caixa.top, limite.top);
  const right = Math.min(caixa.right, limite.right);
  const bottom = Math.min(caixa.bottom, limite.bottom);
  if (left >= right || top >= bottom) return undefined;
  return { left, top, right, bottom };
}

function cabeNoMinimo(caixa: Caixa, minimo: TamanhoMinimo): boolean {
  return caixa.right - caixa.left >= minimo.largura && caixa.bottom - caixa.top >= minimo.altura;
}

function contem(externa: Caixa, interna: Caixa): boolean {
  return (
    externa.left <= interna.left &&
    externa.top <= interna.top &&
    externa.right >= interna.right &&
    externa.bottom >= interna.bottom
  );
}

function podarContidos(caixas: readonly Caixa[]): Caixa[] {
  const resultado: Caixa[] = [];
  for (let i = 0; i < caixas.length; i++) {
    const atual = caixas[i];
    let redundante = false;
    for (let j = 0; j < caixas.length; j++) {
      if (i === j) continue;
      if (contem(caixas[j], atual)) {
        // Em caso de retângulos idênticos, preserva apenas o primeiro.
        if (
          caixas[j].left === atual.left &&
          caixas[j].top === atual.top &&
          caixas[j].right === atual.right &&
          caixas[j].bottom === atual.bottom &&
          j > i
        ) {
          continue;
        }
        redundante = true;
        break;
      }
    }
    if (!redundante) resultado.push(atual);
  }
  return resultado;
}

function area(caixa: Caixa): number {
  return Math.max(0, caixa.right - caixa.left) * Math.max(0, caixa.bottom - caixa.top);
}

function distanciaQuadrada(caixa: Caixa, ponto: Ponto): number {
  const dx = ponto.x < caixa.left ? caixa.left - ponto.x : ponto.x > caixa.right ? ponto.x - caixa.right : 0;
  const dy = ponto.y < caixa.top ? caixa.top - ponto.y : ponto.y > caixa.bottom ? ponto.y - caixa.bottom : 0;
  return dx * dx + dy * dy;
}
