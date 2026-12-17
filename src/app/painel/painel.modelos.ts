export type PeriodoRelatorio = '24h' | '7d' | '30d' | 'tudo';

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
