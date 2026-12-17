import type { RegistroAcesso, RegistroVisitante } from './supabase.js';

export type PeriodoRelatorio = '24h' | '7d' | '30d' | 'tudo';

export interface OpcoesAgregacao {
  periodo: PeriodoRelatorio;
  incluirPrevias: boolean;
  incluirIgnorados: boolean;
  agora?: Date;
}

export interface ResumoRelatorio {
  totalAcessos: number;
  pessoasUnicas: number;
  regioesUnicas: number;
  ultimoAcessoEm: string | null;
}

export interface VisitanteNaRegiao {
  visitanteId: string;
  nome: string;
  apelido: string | null;
  ignorado: boolean;
  acessos: number;
  ultimoAcessoEm: string;
}

export interface GrupoPorRegiao {
  chave: string;
  pais: string | null;
  regiao: string | null;
  cidade: string | null;
  rotulo: string;
  acessos: number;
  pessoasUnicas: number;
  ultimoAcessoEm: string;
  visitantes: VisitanteNaRegiao[];
}

export interface RegiaoDoVisitante {
  chave: string;
  rotulo: string;
  acessos: number;
}

export interface GrupoPorVisitante {
  visitanteId: string;
  nome: string;
  apelido: string | null;
  ignorado: boolean;
  acessos: number;
  primeiroAcessoEm: string;
  ultimoAcessoEm: string;
  dispositivos: string[];
  regioes: RegiaoDoVisitante[];
}

export interface ItemAcesso {
  id: string;
  acessadoEm: string;
  visitanteId: string;
  nomeVisitante: string;
  apelido: string | null;
  ignorado: boolean;
  chaveRegiao: string;
  rotuloRegiao: string;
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

export interface RelatorioAcessos {
  geradoEm: string;
  periodo: PeriodoRelatorio;
  incluirPrevias: boolean;
  incluirIgnorados: boolean;
  resumo: ResumoRelatorio;
  porRegiao: GrupoPorRegiao[];
  porVisitante: GrupoPorVisitante[];
  acessos: ItemAcesso[];
}

const JANELAS_MS: Record<Exclude<PeriodoRelatorio, 'tudo'>, number> = {
  '24h': 24 * 60 * 60 * 1000,
  '7d': 7 * 24 * 60 * 60 * 1000,
  '30d': 30 * 24 * 60 * 60 * 1000,
};

export function normalizarPeriodo(valor: string | null): PeriodoRelatorio {
  if (valor === '24h' || valor === '7d' || valor === '30d' || valor === 'tudo') {
    return valor;
  }
  return 'tudo';
}

export function rotuloRegiao(
  pais: string | null,
  regiao: string | null,
  cidade: string | null,
): string {
  const local = [cidade, regiao].filter((parte): parte is string => Boolean(parte)).join(', ');
  if (local && pais) {
    return `${local} · ${pais}`;
  }
  if (local) {
    return local;
  }
  if (pais) {
    return pais;
  }
  return 'Local desconhecido';
}

export function chaveRegiao(
  pais: string | null,
  regiao: string | null,
  cidade: string | null,
): string {
  return `${pais ?? ''}|${regiao ?? ''}|${cidade ?? ''}`;
}

export function nomeVisitantePadrao(visitanteId: string): string {
  const limpo = visitanteId.replace(/^anon:/, '').slice(0, 6);
  return `Visitante ${limpo}`;
}

export function agregarRelatorio(
  acessos: RegistroAcesso[],
  visitantes: RegistroVisitante[],
  opcoes: OpcoesAgregacao,
): RelatorioAcessos {
  const agora = opcoes.agora ?? new Date();
  const corteMs = opcoes.periodo === 'tudo' ? null : agora.getTime() - JANELAS_MS[opcoes.periodo];

  const mapaVisitantes = new Map<string, RegistroVisitante>();
  for (const visitante of visitantes) {
    mapaVisitantes.set(visitante.visitante_id, visitante);
  }

  const filtrados = acessos
    .filter((acesso) => {
      if (corteMs !== null && Date.parse(acesso.acessado_em) < corteMs) {
        return false;
      }
      if (!opcoes.incluirPrevias && acesso.previa) {
        return false;
      }
      const meta = mapaVisitantes.get(acesso.visitante_id);
      if (!opcoes.incluirIgnorados && meta?.ignorado) {
        return false;
      }
      return true;
    })
    .sort((a, b) => Date.parse(b.acessado_em) - Date.parse(a.acessado_em));

  interface AcumuladorRegiao {
    chave: string;
    pais: string | null;
    regiao: string | null;
    cidade: string | null;
    rotulo: string;
    acessos: number;
    ultimoAcessoEm: string;
    visitantes: Map<string, VisitanteNaRegiao>;
  }

  interface AcumuladorVisitante {
    visitanteId: string;
    nome: string;
    apelido: string | null;
    ignorado: boolean;
    acessos: number;
    primeiroAcessoEm: string;
    ultimoAcessoEm: string;
    dispositivos: Set<string>;
    regioes: Map<string, RegiaoDoVisitante>;
  }

  const regioes = new Map<string, AcumuladorRegiao>();
  const pessoas = new Map<string, AcumuladorVisitante>();
  const itens: ItemAcesso[] = [];

  for (const acesso of filtrados) {
    const meta = mapaVisitantes.get(acesso.visitante_id);
    const apelido = meta?.apelido?.trim() || null;
    const ignorado = Boolean(meta?.ignorado);
    const nome = apelido ?? nomeVisitantePadrao(acesso.visitante_id);
    const chave = chaveRegiao(acesso.pais, acesso.regiao, acesso.cidade);
    const rotulo = rotuloRegiao(acesso.pais, acesso.regiao, acesso.cidade);

    let grupoRegiao = regioes.get(chave);
    if (!grupoRegiao) {
      grupoRegiao = {
        chave,
        pais: acesso.pais,
        regiao: acesso.regiao,
        cidade: acesso.cidade,
        rotulo,
        acessos: 0,
        ultimoAcessoEm: acesso.acessado_em,
        visitantes: new Map(),
      };
      regioes.set(chave, grupoRegiao);
    }
    grupoRegiao.acessos += 1;
    if (Date.parse(acesso.acessado_em) > Date.parse(grupoRegiao.ultimoAcessoEm)) {
      grupoRegiao.ultimoAcessoEm = acesso.acessado_em;
    }

    let visitanteNaRegiao = grupoRegiao.visitantes.get(acesso.visitante_id);
    if (!visitanteNaRegiao) {
      visitanteNaRegiao = {
        visitanteId: acesso.visitante_id,
        nome,
        apelido,
        ignorado,
        acessos: 0,
        ultimoAcessoEm: acesso.acessado_em,
      };
      grupoRegiao.visitantes.set(acesso.visitante_id, visitanteNaRegiao);
    }
    visitanteNaRegiao.acessos += 1;
    if (Date.parse(acesso.acessado_em) > Date.parse(visitanteNaRegiao.ultimoAcessoEm)) {
      visitanteNaRegiao.ultimoAcessoEm = acesso.acessado_em;
    }

    let grupoVisitante = pessoas.get(acesso.visitante_id);
    if (!grupoVisitante) {
      grupoVisitante = {
        visitanteId: acesso.visitante_id,
        nome,
        apelido,
        ignorado,
        acessos: 0,
        primeiroAcessoEm: acesso.acessado_em,
        ultimoAcessoEm: acesso.acessado_em,
        dispositivos: new Set(),
        regioes: new Map(),
      };
      pessoas.set(acesso.visitante_id, grupoVisitante);
    }
    grupoVisitante.acessos += 1;
    if (Date.parse(acesso.acessado_em) < Date.parse(grupoVisitante.primeiroAcessoEm)) {
      grupoVisitante.primeiroAcessoEm = acesso.acessado_em;
    }
    if (Date.parse(acesso.acessado_em) > Date.parse(grupoVisitante.ultimoAcessoEm)) {
      grupoVisitante.ultimoAcessoEm = acesso.acessado_em;
    }
    if (acesso.dispositivo) {
      grupoVisitante.dispositivos.add(acesso.dispositivo);
    }

    let regiaoDoVisitante = grupoVisitante.regioes.get(chave);
    if (!regiaoDoVisitante) {
      regiaoDoVisitante = { chave, rotulo, acessos: 0 };
      grupoVisitante.regioes.set(chave, regiaoDoVisitante);
    }
    regiaoDoVisitante.acessos += 1;

    if (itens.length < 200) {
      itens.push({
        id: acesso.id,
        acessadoEm: acesso.acessado_em,
        visitanteId: acesso.visitante_id,
        nomeVisitante: nome,
        apelido,
        ignorado,
        chaveRegiao: chave,
        rotuloRegiao: rotulo,
        pais: acesso.pais,
        regiao: acesso.regiao,
        cidade: acesso.cidade,
        fuso: acesso.fuso,
        caminho: acesso.caminho,
        tela: acesso.tela,
        previa: acesso.previa,
        dispositivo: acesso.dispositivo,
        origem: acesso.origem,
      });
    }
  }

  const porRegiao: GrupoPorRegiao[] = [...regioes.values()]
    .map((grupo) => ({
      chave: grupo.chave,
      pais: grupo.pais,
      regiao: grupo.regiao,
      cidade: grupo.cidade,
      rotulo: grupo.rotulo,
      acessos: grupo.acessos,
      pessoasUnicas: grupo.visitantes.size,
      ultimoAcessoEm: grupo.ultimoAcessoEm,
      visitantes: [...grupo.visitantes.values()].sort(
        (a, b) =>
          b.acessos - a.acessos || Date.parse(b.ultimoAcessoEm) - Date.parse(a.ultimoAcessoEm),
      ),
    }))
    .sort((a, b) => b.acessos - a.acessos || a.rotulo.localeCompare(b.rotulo, 'pt-BR'));

  const porVisitante: GrupoPorVisitante[] = [...pessoas.values()]
    .map((grupo) => ({
      visitanteId: grupo.visitanteId,
      nome: grupo.nome,
      apelido: grupo.apelido,
      ignorado: grupo.ignorado,
      acessos: grupo.acessos,
      primeiroAcessoEm: grupo.primeiroAcessoEm,
      ultimoAcessoEm: grupo.ultimoAcessoEm,
      dispositivos: [...grupo.dispositivos].sort((a, b) => a.localeCompare(b, 'pt-BR')),
      regioes: [...grupo.regioes.values()].sort(
        (a, b) => b.acessos - a.acessos || a.rotulo.localeCompare(b.rotulo, 'pt-BR'),
      ),
    }))
    .sort(
      (a, b) =>
        b.acessos - a.acessos || Date.parse(b.ultimoAcessoEm) - Date.parse(a.ultimoAcessoEm),
    );

  return {
    geradoEm: agora.toISOString(),
    periodo: opcoes.periodo,
    incluirPrevias: opcoes.incluirPrevias,
    incluirIgnorados: opcoes.incluirIgnorados,
    resumo: {
      totalAcessos: filtrados.length,
      pessoasUnicas: pessoas.size,
      regioesUnicas: regioes.size,
      ultimoAcessoEm: filtrados[0]?.acessado_em ?? null,
    },
    porRegiao,
    porVisitante,
    acessos: itens,
  };
}
