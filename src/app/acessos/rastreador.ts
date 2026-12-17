import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { lembrado, lembrar } from '../aparelho/armazenamento';

export const CHAVE_VISITANTE = 'dhufaz.visitante';
export const CHAVE_IGNORAR_ACESSO = 'dhufaz.ignorar_acesso';

export type TelaAcesso = 'contagem-regressiva' | 'perfil';

function gerarIdentificador(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Registra o acesso de forma silenciosa via Vercel Function (`/api/acesso`).
 * Em ambiente estático sem `/api` ou em caso de falha de rede, não exibe erro
 * nem interrompe o site.
 */
@Injectable({ providedIn: 'root' })
export class RastreadorDeAcessos {
  private readonly plataforma = inject(PLATFORM_ID);
  private jaRegistrou = false;

  aparelhoIgnorado(): boolean {
    if (!isPlatformBrowser(this.plataforma)) {
      return false;
    }
    return lembrado(CHAVE_IGNORAR_ACESSO) === 'sim';
  }

  definirAparelhoIgnorado(ignorar: boolean): void {
    if (!isPlatformBrowser(this.plataforma)) {
      return;
    }
    lembrar(CHAVE_IGNORAR_ACESSO, ignorar ? 'sim' : 'nao');
  }

  registrar(tela: TelaAcesso, previa: boolean): void {
    if (!isPlatformBrowser(this.plataforma) || this.jaRegistrou || this.aparelhoIgnorado()) {
      return;
    }
    this.jaRegistrou = true;

    const existente = lembrado(CHAVE_VISITANTE)?.trim();
    const visitanteId = existente && existente.length > 0 ? existente : gerarIdentificador();
    if (!existente) {
      lembrar(CHAVE_VISITANTE, visitanteId);
    }

    const origem = this.obterOrigemExterna();
    const caminho = window.location.pathname || '/';

    void fetch('/api/acesso', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitanteId,
        caminho,
        tela,
        previa,
        origem,
      }),
      keepalive: true,
    }).catch(() => undefined);
  }

  private obterOrigemExterna(): string | null {
    const referencia = document.referrer?.trim();
    if (!referencia) {
      return null;
    }
    try {
      const url = new URL(referencia);
      return url.hostname !== window.location.hostname ? referencia : null;
    } catch {
      return null;
    }
  }
}
