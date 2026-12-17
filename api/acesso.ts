import {
  ehBot,
  extrairGeo,
  extrairIp,
  gerarIpHash,
  resumirDispositivo,
  sanitizarOrigem,
  sanitizarTextoCurto,
} from './_lib/acesso.js';
import { inserirAcesso, supabaseConfigurado } from './_lib/supabase.js';

const CABECALHOS_PADRAO = { 'Cache-Control': 'no-store' };

function respostaVazia(status: number): Response {
  return new Response(null, { status, headers: CABECALHOS_PADRAO });
}

function respostaErro(status: number, mensagem: string): Response {
  return new Response(JSON.stringify({ erro: mensagem }), {
    status,
    headers: {
      ...CABECALHOS_PADRAO,
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
}

function ehTelaValida(valor: unknown): valor is 'contagem-regressiva' | 'perfil' {
  return valor === 'contagem-regressiva' || valor === 'perfil';
}

export async function POST(request: Request): Promise<Response> {
  if (!supabaseConfigurado()) {
    return respostaVazia(204);
  }

  const userAgent = request.headers.get('user-agent');
  if (ehBot(userAgent)) {
    return respostaVazia(204);
  }

  let corpo: Record<string, unknown>;
  try {
    const bruto: unknown = await request.json();
    if (!bruto || typeof bruto !== 'object' || Array.isArray(bruto)) {
      return respostaErro(400, 'Corpo inválido.');
    }
    corpo = bruto as Record<string, unknown>;
  } catch {
    return respostaErro(400, 'JSON inválido.');
  }

  const tela = corpo['tela'];
  if (!ehTelaValida(tela)) {
    return respostaErro(400, 'Tela inválida.');
  }

  const caminhoBruto = corpo['caminho'];
  const caminho =
    typeof caminhoBruto === 'string' && caminhoBruto.startsWith('/')
      ? caminhoBruto.slice(0, 120)
      : '/';

  const previa = corpo['previa'] === true;
  const origem = sanitizarOrigem(corpo['origem']);
  const visitanteId = sanitizarTextoCurto(corpo['visitanteId'], 80);

  const geo = extrairGeo(request.headers);
  const ip = extrairIp(request.headers);
  const segredo = process.env['PAINEL_SENHA'] ?? process.env['SUPABASE_SERVICE_ROLE_KEY'] ?? '';
  const ipHash = gerarIpHash(ip, segredo);
  const visitanteIdFinal = visitanteId ?? `anon:${ipHash}`;
  const dispositivo = resumirDispositivo(userAgent);

  try {
    await inserirAcesso({
      visitante_id: visitanteIdFinal,
      ip_hash: ipHash,
      pais: geo.pais,
      regiao: geo.regiao,
      cidade: geo.cidade,
      fuso: geo.fuso,
      caminho,
      tela,
      previa,
      dispositivo,
      origem,
    });
    return respostaVazia(204);
  } catch (erro) {
    console.error('Erro ao registrar acesso:', erro);
    return respostaErro(502, 'Não foi possível registrar o acesso.');
  }
}
