import { Locator, Page } from '@playwright/test';
import { conteudo as conteudoDeExemplo } from '../src/app/conteudo/conteudo.exemplo';
import { FUSO_DO_SITE } from '../src/app/relogio/calendario';

/** Instante no fuso fixo do site (America/Sao_Paulo, UTC−3). */
export function emBrasilia(dataHora: string): Date {
  return new Date(`${dataHora}${FUSO_DO_SITE}`);
}

/** Abre uma página com o relógio do navegador parado no instante dado. */
export async function abrirEm(page: Page, instante: Date, caminho = '/'): Promise<void> {
  await page.clock.install({ time: instante });
  await page.goto(caminho);
}

/** O título do Perfil, que só existe quando o Perfil está aberto. */
export function tituloDoPerfil(page: Page): Locator {
  return page.getByRole('heading', { level: 1, name: 'Aquele em que a Dhu faz quase 23' });
}

export const SEGREDO_DE_EXEMPLO = conteudoDeExemplo.previa.segredo;
