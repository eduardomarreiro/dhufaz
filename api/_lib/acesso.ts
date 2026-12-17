import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export interface GeoAcesso {
  pais: string | null;
  regiao: string | null;
  cidade: string | null;
  fuso: string | null;
}

const PADRAO_BOT =
  /bot|crawler|spider|headless|curl\/|wget\/|lighthouse|whatsapp|telegrambot|facebookexternalhit|twitterbot|slackbot|discordbot|bingpreview|vercel-|uptimerobot|pingdom|google-inspectiontool/i;

function limparCabecalho(valor: string | null): string | null {
  if (!valor) {
    return null;
  }
  const limpo = valor.trim();
  return limpo.length > 0 ? limpo : null;
}

function decodificarCidade(valor: string | null): string | null {
  const limpo = limparCabecalho(valor);
  if (!limpo) {
    return null;
  }
  try {
    const decodificado = decodeURIComponent(limpo).trim();
    return decodificado.length > 0 ? decodificado : null;
  } catch {
    return limpo;
  }
}

export function extrairGeo(headers: Headers): GeoAcesso {
  return {
    pais: limparCabecalho(headers.get('x-vercel-ip-country')),
    regiao: limparCabecalho(headers.get('x-vercel-ip-country-region')),
    cidade: decodificarCidade(headers.get('x-vercel-ip-city')),
    fuso: limparCabecalho(headers.get('x-vercel-ip-timezone')),
  };
}

export function extrairIp(headers: Headers): string {
  const encaminhado = limparCabecalho(headers.get('x-forwarded-for'));
  if (encaminhado) {
    const primeiro = encaminhado.split(',')[0]?.trim();
    if (primeiro) {
      return primeiro;
    }
  }
  return limparCabecalho(headers.get('x-real-ip')) ?? 'desconhecido';
}

export function gerarIpHash(ip: string, segredo: string): string {
  return createHmac('sha256', segredo).update(ip).digest('hex').slice(0, 16);
}

export function resumirDispositivo(userAgent: string | null): string {
  const ua = userAgent ?? '';

  let sistema = 'Outro';
  if (/iPhone/i.test(ua)) {
    sistema = 'iPhone';
  } else if (/iPad/i.test(ua)) {
    sistema = 'iPad';
  } else if (/Android/i.test(ua)) {
    sistema = 'Android';
  } else if (/Windows/i.test(ua)) {
    sistema = 'Windows';
  } else if (/Macintosh|Mac OS X/i.test(ua)) {
    sistema = 'macOS';
  } else if (/Linux/i.test(ua)) {
    sistema = 'Linux';
  }

  let navegador = 'Outro';
  if (/Edg\//i.test(ua)) {
    navegador = 'Edge';
  } else if (/Firefox\/|FxiOS\//i.test(ua)) {
    navegador = 'Firefox';
  } else if (/Chrome\/|CriOS\//i.test(ua)) {
    navegador = 'Chrome';
  } else if (/Safari\//i.test(ua)) {
    navegador = 'Safari';
  }

  return `${sistema} · ${navegador}`;
}

export function ehBot(userAgent: string | null): boolean {
  if (!userAgent || userAgent.trim().length === 0) {
    return false;
  }
  return PADRAO_BOT.test(userAgent);
}

export function sanitizarOrigem(origem: unknown): string | null {
  if (typeof origem !== 'string') {
    return null;
  }
  const limpa = origem.trim();
  if (!limpa) {
    return null;
  }
  try {
    const url = new URL(limpa);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return null;
    }
    return url.hostname.slice(0, 120);
  } catch {
    return null;
  }
}

export function sanitizarTextoCurto(valor: unknown, maximo: number): string | null {
  if (typeof valor !== 'string') {
    return null;
  }
  const limpo = valor.trim();
  if (!limpo) {
    return null;
  }
  return limpo.slice(0, maximo);
}

function hashSha256(valor: string): Buffer {
  return createHash('sha256').update(valor).digest();
}

export function validarAutorizacao(headers: Headers, senhaEsperada: string): boolean {
  if (!senhaEsperada) {
    return false;
  }
  const cabecalho = headers.get('authorization');
  if (!cabecalho || !cabecalho.startsWith('Bearer ')) {
    return false;
  }
  const token = cabecalho.slice('Bearer '.length).trim();
  if (!token) {
    return false;
  }
  return timingSafeEqual(hashSha256(token), hashSha256(senhaEsperada));
}
