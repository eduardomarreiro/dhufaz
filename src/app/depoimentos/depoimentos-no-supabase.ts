import { Injectable, inject } from '@angular/core';
import { CONFIGURACAO_DO_SUPABASE } from './configuracao-do-supabase';
import { NovoDepoimento } from './depoimento';

const BALDE_DAS_FOTOS = 'fotos-dos-depoimentos';
const TEMPO_LIMITE_MS = 60_000;

/**
 * O único lugar do site que fala com o Supabase. Só sabe inserir: as regras de
 * acesso não deixam o público ler, editar nem apagar nada.
 */
@Injectable({ providedIn: 'root' })
export class DepoimentosNoSupabase {
  private readonly configuracao = inject(CONFIGURACAO_DO_SUPABASE);

  async enviar({ id, nome, texto, foto }: NovoDepoimento): Promise<void> {
    const caminhoDaFoto = foto ? `${id}.jpg` : null;
    if (foto) {
      const resposta = await this.inserir(
        `/storage/v1/object/${BALDE_DAS_FOTOS}/${caminhoDaFoto}`,
        { 'content-type': 'image/jpeg' },
        await foto.arrayBuffer(),
      );
      if (!resposta.ok && !(await fotoJaEnviada(resposta))) throw falha(resposta);
    }

    const resposta = await this.inserir(
      '/rest/v1/depoimentos',
      { 'content-type': 'application/json', prefer: 'return=minimal' },
      JSON.stringify({ id, nome, texto, caminho_da_foto: caminhoDaFoto }),
    );
    // 409: este mesmo Depoimento já foi salvo numa tentativa cuja resposta se perdeu.
    if (!resposta.ok && resposta.status !== 409) throw falha(resposta);
  }

  private inserir(
    caminho: string,
    cabecalhos: Record<string, string>,
    corpo: BodyInit,
  ): Promise<Response> {
    const { url, chavePublica } = this.configuracao;
    if (!url || !chavePublica) throw new Error('O Supabase não foi configurado neste build.');
    return fetch(url + caminho, {
      method: 'POST',
      headers: { ...cabecalhos, ...cabecalhosDaChave(chavePublica) },
      body: corpo,
      signal: AbortSignal.timeout(TEMPO_LIMITE_MS),
    });
  }
}

/**
 * A chave "publishable" vai só em `apikey`: não é um JWT. A "anon" antiga é um
 * JWT e vai também em `authorization`.
 */
function cabecalhosDaChave(chave: string): Record<string, string> {
  return chave.startsWith('eyJ')
    ? { apikey: chave, authorization: `Bearer ${chave}` }
    : { apikey: chave };
}

/** O Storage avisa de arquivo repetido com 409 no status ou só no corpo da resposta. */
async function fotoJaEnviada(resposta: Response): Promise<boolean> {
  if (resposta.status === 409) return true;
  const corpo: unknown = await resposta
    .clone()
    .json()
    .catch(() => null);
  return (corpo as { statusCode?: unknown } | null)?.statusCode === '409';
}

function falha(resposta: Response): Error {
  return new Error(`O Supabase respondeu ${resposta.status}.`);
}
