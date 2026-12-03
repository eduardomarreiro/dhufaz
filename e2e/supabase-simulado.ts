import { Page, Request } from '@playwright/test';

/** O endereço e a chave pública que o build de teste recebe (ver `angular.json`). */
export const URL_SIMULADA = 'https://supabase.exemplo.test';
export const CHAVE_SIMULADA = 'chave-publica-de-exemplo';

export interface SupabaseSimulado {
  /** Tudo o que a página pediu ao Supabase, na ordem. */
  pedidos: Request[];
  /** Os Depoimentos inseridos, como chegaram. */
  depoimentos(): Record<string, unknown>[];
  /** As próximas inserções respondem com este status (201 = salvo). */
  responderCom(status: number): void;
  /** O Storage recusa as próximas fotos como repetidas, do jeito dele: 400 com 409 no corpo. */
  fotoJaExiste(): void;
  /** Os próximos pedidos falham como se não houvesse internet. */
  derrubar(): void;
  /** Segura as respostas até a função devolvida ser chamada. */
  segurar(): () => void;
}

/** Intercepta a rede e faz o papel do Supabase: o REST da tabela e o Storage das fotos. */
export async function simularSupabase(page: Page): Promise<SupabaseSimulado> {
  const pedidos: Request[] = [];
  let status = 201;
  let semInternet = false;
  let fotoRepetida = false;
  let espera = Promise.resolve();

  await page.route(`${URL_SIMULADA}/**`, async (rota) => {
    const pedido = rota.request();
    pedidos.push(pedido);
    await espera;
    if (semInternet) return rota.abort('internetdisconnected');
    if (fotoRepetida && new URL(pedido.url()).pathname.startsWith('/storage/')) {
      return rota.fulfill({
        status: 400,
        headers: { 'access-control-allow-origin': '*' },
        contentType: 'application/json',
        body: JSON.stringify({ statusCode: '409', error: 'Duplicate' }),
      });
    }
    await rota.fulfill({
      status,
      headers: { 'access-control-allow-origin': '*' },
      contentType: 'application/json',
      // Mesmo que o servidor devolvesse Depoimentos alheios, a página não pode mostrá-los.
      body: JSON.stringify([{ nome: 'Outra pessoa', texto: 'Depoimento de outra pessoa' }]),
    });
  });

  return {
    pedidos,
    depoimentos: () =>
      pedidos
        .filter((p) => new URL(p.url()).pathname === '/rest/v1/depoimentos')
        .map((p) => p.postDataJSON() as Record<string, unknown>),
    responderCom: (novo) => (status = novo),
    fotoJaExiste: () => (fotoRepetida = true),
    derrubar: () => (semInternet = true),
    segurar: () => {
      let liberar = () => {};
      espera = new Promise<void>((resolver) => (liberar = resolver));
      return liberar;
    },
  };
}
