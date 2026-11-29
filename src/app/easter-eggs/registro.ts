import { Injectable, computed, inject, signal } from '@angular/core';
import { lembrado, lembrar } from '../aparelho/armazenamento';
import { Sons } from '../som/sons';
import { EASTER_EGGS, EasterEgg } from './easter-eggs';

const CHAVE_NO_APARELHO = 'dhufaz.easter-eggs';

/** Quantos Easter eggs a Dhu já encontrou, de quantos existem. */
export interface Placar {
  encontrados: number;
  total: number;
}

/**
 * O registro central dos Easter eggs: quais a Dhu já encontrou (salvos no aparelho),
 * o placar e o Acerto de cada descoberta. Só a primeira vez de cada um conta.
 */
@Injectable({ providedIn: 'root' })
export class RegistroDeEasterEggs {
  private readonly sons = inject(Sons);
  private readonly achados = signal<ReadonlySet<EasterEgg>>(lerDoAparelho());
  private readonly contagemDeDescobertas = signal(0);

  readonly encontrados = this.achados.asReadonly();
  readonly placar = computed<Placar>(() => ({
    encontrados: this.achados().size,
    total: EASTER_EGGS.length,
  }));
  /** Quantas descobertas houve nesta visita. Cresce a cada Acerto, para o anúncio verde. */
  readonly descobertas = this.contagemDeDescobertas.asReadonly();

  /** Marca o Easter egg como encontrado. Diz se foi a primeira vez (e então houve Acerto). */
  encontrar(easterEgg: EasterEgg): boolean {
    if (this.achados().has(easterEgg)) return false;
    const achados = new Set(this.achados()).add(easterEgg);
    this.achados.set(achados);
    lembrar(CHAVE_NO_APARELHO, JSON.stringify([...achados]));
    this.contagemDeDescobertas.update((contagem) => contagem + 1);
    this.sons.tocar('acerto');
    return true;
  }
}

/** O que está salvo no aparelho, ignorando o que não for um Easter egg conhecido. */
function lerDoAparelho(): ReadonlySet<EasterEgg> {
  try {
    const salvos: unknown = JSON.parse(lembrado(CHAVE_NO_APARELHO) ?? '[]');
    if (!Array.isArray(salvos)) return new Set();
    return new Set(EASTER_EGGS.filter((easterEgg) => salvos.includes(easterEgg)));
  } catch {
    return new Set();
  }
}
