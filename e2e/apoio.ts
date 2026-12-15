import { Locator, Page, expect } from '@playwright/test';
import { conteudo as conteudoDeExemplo } from '../src/app/conteudo/conteudo.exemplo';
import { depoimentosCongelados as depoimentosCongeladosDeExemplo } from '../src/app/conteudo/depoimentos-congelados.exemplo';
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

/**
 * O conteúdo de exemplo, o mesmo que o build de teste mostra na tela: os testes o leem em vez de
 * copiar os textos. Não serve para os testes do build real.
 */
export const exemplo = conteudoDeExemplo;

/** Os Depoimentos congelados de exemplo, que o build de teste mostra na agenda. */
export const depoimentosDeExemplo = depoimentosCongeladosDeExemplo;

export const SEGREDO_DE_EXEMPLO = exemplo.previa.segredo;

/** Quanto o relógio anda entre abrir a página e parar, para o Angular terminar de renderizar. */
const FOLGA_DE_ABERTURA_MS = 2000;

/** Como `abrirEm`, mas o relógio fica parado: o tempo só anda com `passar`. */
export async function abrirParado(page: Page, instante: Date, caminho = '/'): Promise<void> {
  await page.clock.install({ time: new Date(instante.getTime() - FOLGA_DE_ABERTURA_MS) });
  await page.goto(caminho);
  await page.clock.pauseAt(instante);
}

/** Faz o relógio parado andar, rodando quadro a quadro as animações do caminho. */
export async function passar(page: Page, milissegundos: number): Promise<void> {
  await page.clock.runFor(milissegundos);
}

/** O único toque da Intro. Funciona com o relógio parado ou andando. */
export async function entrarPelaIntro(page: Page): Promise<void> {
  await page.getByRole('button', { name: exemplo.intro.entrar }).click();
  await page.clock.runFor(100);
}

/** Espera a frase que está à vista no Contador (sem espaços, como o olho a lê). */
export async function esperarFrase(page: Page, frase: string): Promise<void> {
  const contador = page.getByTestId('frase-do-contador');
  await expect.poll(async () => (await contador.innerText()).replace(/\s/g, '')).toBe(frase);
}

/** Um dedo que encosta no meio do elemento e arrasta `dx` para o lado e `dy` para baixo. */
export async function deslizar(alvo: Locator, dx: number, dy = 0): Promise<void> {
  const caixa = (await alvo.boundingBox())!;
  const [x, y] = [caixa.x + caixa.width / 2, caixa.y + caixa.height / 2];
  const dedo = { pointerId: 7, pointerType: 'touch', isPrimary: true, bubbles: true };
  await alvo.dispatchEvent('pointerdown', { ...dedo, clientX: x, clientY: y });
  await alvo.dispatchEvent('pointermove', { ...dedo, clientX: x + dx / 2, clientY: y + dy / 2 });
  await alvo.dispatchEvent('pointerup', { ...dedo, clientX: x + dx, clientY: y + dy });
}
