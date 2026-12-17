export interface RegistroAcesso {
  id: string;
  acessado_em: string;
  visitante_id: string;
  ip_hash: string;
  pais: string | null;
  regiao: string | null;
  cidade: string | null;
  fuso: string | null;
  caminho: string;
  tela: 'contagem-regressiva' | 'perfil';
  previa: boolean;
  dispositivo: string | null;
  origem: string | null;
}

export type NovoAcesso = Omit<RegistroAcesso, 'id' | 'acessado_em'>;

export interface RegistroVisitante {
  visitante_id: string;
  apelido: string | null;
  ignorado: boolean;
  atualizado_em: string;
}

function obterConfiguracao(): { urlBase: string; chave: string } {
  const url = process.env['SUPABASE_URL']?.trim();
  const chave = process.env['SUPABASE_SERVICE_ROLE_KEY']?.trim();
  if (!url || !chave) {
    throw new Error('Supabase não configurado no ambiente.');
  }
  return {
    urlBase: url.replace(/\/+$/, ''),
    chave,
  };
}

export function cabecalhosSupabase(
  chave: string,
  extras: Record<string, string> = {},
): Record<string, string> {
  const cabecalhos: Record<string, string> = {
    apikey: chave,
    'Content-Type': 'application/json',
  };
  // Chaves novas (sb_secret_ / sb_publishable_) não são JWT e devem ir apenas no header apikey.
  if (!chave.startsWith('sb_')) {
    cabecalhos['Authorization'] = `Bearer ${chave}`;
  }
  return {
    ...cabecalhos,
    ...extras,
  };
}

export function supabaseConfigurado(): boolean {
  return Boolean(
    process.env['SUPABASE_URL']?.trim() && process.env['SUPABASE_SERVICE_ROLE_KEY']?.trim(),
  );
}

export async function inserirAcesso(registro: NovoAcesso): Promise<void> {
  const { urlBase, chave } = obterConfiguracao();
  const resposta = await fetch(`${urlBase}/rest/v1/acessos`, {
    method: 'POST',
    headers: cabecalhosSupabase(chave, { Prefer: 'return=minimal' }),
    body: JSON.stringify(registro),
  });
  if (!resposta.ok) {
    const detalhe = await resposta.text().catch(() => '');
    throw new Error(`Falha ao gravar acesso (${resposta.status}): ${detalhe}`);
  }
}

export async function listarAcessos(limite = 2000): Promise<RegistroAcesso[]> {
  const { urlBase, chave } = obterConfiguracao();
  const url = `${urlBase}/rest/v1/acessos?select=*&order=acessado_em.desc&limit=${limite}`;
  const resposta = await fetch(url, {
    method: 'GET',
    headers: cabecalhosSupabase(chave),
  });
  if (!resposta.ok) {
    const detalhe = await resposta.text().catch(() => '');
    throw new Error(`Falha ao listar acessos (${resposta.status}): ${detalhe}`);
  }
  return (await resposta.json()) as RegistroAcesso[];
}

export async function listarVisitantes(): Promise<RegistroVisitante[]> {
  const { urlBase, chave } = obterConfiguracao();
  const resposta = await fetch(`${urlBase}/rest/v1/visitantes?select=*`, {
    method: 'GET',
    headers: cabecalhosSupabase(chave),
  });
  if (!resposta.ok) {
    const detalhe = await resposta.text().catch(() => '');
    throw new Error(`Falha ao listar visitantes (${resposta.status}): ${detalhe}`);
  }
  return (await resposta.json()) as RegistroVisitante[];
}

export async function salvarVisitante(entrada: {
  visitante_id: string;
  apelido?: string | null;
  ignorado?: boolean;
}): Promise<RegistroVisitante> {
  const { urlBase, chave } = obterConfiguracao();
  const corpo: Record<string, unknown> = {
    visitante_id: entrada.visitante_id,
    atualizado_em: new Date().toISOString(),
  };
  if (entrada.apelido !== undefined) {
    corpo['apelido'] = entrada.apelido;
  }
  if (entrada.ignorado !== undefined) {
    corpo['ignorado'] = entrada.ignorado;
  }

  const resposta = await fetch(`${urlBase}/rest/v1/visitantes?on_conflict=visitante_id`, {
    method: 'POST',
    headers: cabecalhosSupabase(chave, {
      Prefer: 'resolution=merge-duplicates,return=representation',
    }),
    body: JSON.stringify(corpo),
  });
  if (!resposta.ok) {
    const detalhe = await resposta.text().catch(() => '');
    throw new Error(`Falha ao salvar visitante (${resposta.status}): ${detalhe}`);
  }
  const lista = (await resposta.json()) as RegistroVisitante[];
  const salvo = lista[0];
  if (!salvo) {
    throw new Error('Supabase não retornou o visitante salvo.');
  }
  return salvo;
}
