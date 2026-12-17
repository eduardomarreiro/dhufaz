import { sanitizarTextoCurto, validarAutorizacao } from './_lib/acesso.js';
import { agregarRelatorio, normalizarPeriodo } from './_lib/agregacao.js';
import {
  listarAcessos,
  listarVisitantes,
  salvarVisitante,
  supabaseConfigurado,
} from './_lib/supabase.js';

const CABECALHOS_JSON = {
  'Cache-Control': 'no-store',
  'Content-Type': 'application/json; charset=utf-8',
};

function responderJson(status: number, corpo: unknown): Response {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: CABECALHOS_JSON,
  });
}

function verificarAcesso(request: Request): Response | null {
  const senhaEsperada = process.env['PAINEL_SENHA']?.trim();
  if (!senhaEsperada || !supabaseConfigurado()) {
    return responderJson(503, { erro: 'Painel não configurado.' });
  }
  if (!validarAutorizacao(request.headers, senhaEsperada)) {
    return responderJson(401, { erro: 'Não autorizado.' });
  }
  return null;
}

function ehVerdadeiro(valor: string | null): boolean {
  return valor === '1' || valor === 'true';
}

export async function GET(request: Request): Promise<Response> {
  const negado = verificarAcesso(request);
  if (negado) {
    return negado;
  }

  const url = new URL(request.url);
  const periodo = normalizarPeriodo(url.searchParams.get('periodo'));
  const incluirPrevias = ehVerdadeiro(url.searchParams.get('previas'));
  const incluirIgnorados = ehVerdadeiro(url.searchParams.get('ignorados'));

  try {
    const [acessos, visitantes] = await Promise.all([listarAcessos(2000), listarVisitantes()]);
    const relatorio = agregarRelatorio(acessos, visitantes, {
      periodo,
      incluirPrevias,
      incluirIgnorados,
    });
    return responderJson(200, relatorio);
  } catch (erro) {
    console.error('Erro ao montar relatório:', erro);
    return responderJson(502, { erro: 'Não foi possível carregar o relatório.' });
  }
}

export async function PATCH(request: Request): Promise<Response> {
  const negado = verificarAcesso(request);
  if (negado) {
    return negado;
  }

  let corpo: Record<string, unknown>;
  try {
    const bruto: unknown = await request.json();
    if (!bruto || typeof bruto !== 'object' || Array.isArray(bruto)) {
      return responderJson(400, { erro: 'Corpo inválido.' });
    }
    corpo = bruto as Record<string, unknown>;
  } catch {
    return responderJson(400, { erro: 'JSON inválido.' });
  }

  const visitanteId = sanitizarTextoCurto(corpo['visitanteId'], 80);
  if (!visitanteId) {
    return responderJson(400, { erro: 'visitanteId obrigatório.' });
  }

  const temApelido = Object.prototype.hasOwnProperty.call(corpo, 'apelido');
  const temIgnorado = Object.prototype.hasOwnProperty.call(corpo, 'ignorado');
  if (!temApelido && !temIgnorado) {
    return responderJson(400, { erro: 'Informe apelido ou ignorado.' });
  }

  const entrada: { visitante_id: string; apelido?: string | null; ignorado?: boolean } = {
    visitante_id: visitanteId,
  };

  if (temApelido) {
    const apelidoBruto = corpo['apelido'];
    if (apelidoBruto === null) {
      entrada.apelido = null;
    } else if (typeof apelidoBruto === 'string') {
      entrada.apelido = sanitizarTextoCurto(apelidoBruto, 60);
    } else {
      return responderJson(400, { erro: 'Apelido inválido.' });
    }
  }

  if (temIgnorado) {
    const ignoradoBruto = corpo['ignorado'];
    if (typeof ignoradoBruto !== 'boolean') {
      return responderJson(400, { erro: 'Campo ignorado inválido.' });
    }
    entrada.ignorado = ignoradoBruto;
  }

  try {
    const salvo = await salvarVisitante(entrada);
    return responderJson(200, salvo);
  } catch (erro) {
    console.error('Erro ao atualizar visitante:', erro);
    return responderJson(502, { erro: 'Não foi possível atualizar o visitante.' });
  }
}
