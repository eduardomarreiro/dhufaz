import { expect, test } from '@playwright/test';
import {
  ehBot,
  extrairGeo,
  extrairIp,
  gerarIpHash,
  resumirDispositivo,
  sanitizarOrigem,
  validarAutorizacao,
} from '../api/_lib/acesso';
import { agregarRelatorio, normalizarPeriodo } from '../api/_lib/agregacao';
import {
  cabecalhosSupabase,
  type RegistroAcesso,
  type RegistroVisitante,
} from '../api/_lib/supabase';

function criarAcesso(
  parcial: Partial<RegistroAcesso> & Pick<RegistroAcesso, 'id'>,
): RegistroAcesso {
  return {
    acessado_em: '2026-12-27T15:00:00.000Z',
    visitante_id: 'v-1',
    ip_hash: '0123456789abcdef',
    pais: 'BR',
    regiao: 'SP',
    cidade: 'São Paulo',
    fuso: 'America/Sao_Paulo',
    caminho: '/',
    tela: 'perfil',
    previa: false,
    dispositivo: 'iPhone · Safari',
    origem: null,
    ...parcial,
  };
}

test.describe('Helpers de acesso', () => {
  test('extrairGeo decodifica cidade com acento e converte vazios em null', () => {
    const geo = extrairGeo(
      new Headers({
        'x-vercel-ip-country': 'BR',
        'x-vercel-ip-country-region': 'SP',
        'x-vercel-ip-city': 'S%C3%A3o%20Paulo',
        'x-vercel-ip-timezone': '   ',
      }),
    );

    expect(geo).toEqual({
      pais: 'BR',
      regiao: 'SP',
      cidade: 'São Paulo',
      fuso: null,
    });
  });

  test('extrairGeo preserva cidade quando o encoding é inválido', () => {
    const geo = extrairGeo(
      new Headers({
        'x-vercel-ip-city': '%E0%A4%A',
      }),
    );
    expect(geo.cidade).toBe('%E0%A4%A');
  });

  test('extrairIp e gerarIpHash produzem hash determinístico de 16 caracteres hex', () => {
    const ip = extrairIp(new Headers({ 'x-forwarded-for': '203.0.113.10, 10.0.0.1' }));
    expect(ip).toBe('203.0.113.10');

    const h1 = gerarIpHash(ip, 'segredo-a');
    const h2 = gerarIpHash(ip, 'segredo-a');
    const h3 = gerarIpHash(ip, 'segredo-b');
    const h4 = gerarIpHash('203.0.113.11', 'segredo-a');

    expect(h1).toMatch(/^[0-9a-f]{16}$/);
    expect(h1).toBe(h2);
    expect(h1).not.toBe(h3);
    expect(h1).not.toBe(h4);
  });

  test('resumirDispositivo identifica sistemas e navegadores comuns', () => {
    expect(
      resumirDispositivo(
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1',
      ),
    ).toBe('iPhone · Safari');
    expect(
      resumirDispositivo(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0',
      ),
    ).toBe('Windows · Edge');
    expect(resumirDispositivo(null)).toBe('Outro · Outro');
  });

  test('ehBot bloqueia bots/previews e libera navegadores comuns', () => {
    expect(ehBot('WhatsApp/2.24.0 A')).toBe(true);
    expect(ehBot('curl/8.7.1')).toBe(true);
    expect(ehBot('Googlebot/2.1')).toBe(true);
    expect(
      ehBot(
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1',
      ),
    ).toBe(false);
    expect(ehBot(null)).toBe(false);
  });

  test('sanitizarOrigem guarda apenas o hostname de URLs http/https', () => {
    expect(sanitizarOrigem('https://instagram.com/alguma-coisa?x=1')).toBe('instagram.com');
    expect(sanitizarOrigem('javascript:alert(1)')).toBeNull();
    expect(sanitizarOrigem('não é url')).toBeNull();
    expect(sanitizarOrigem(123)).toBeNull();
  });

  test('validarAutorizacao compara Bearer token em tempo constante', () => {
    expect(
      validarAutorizacao(new Headers({ authorization: 'Bearer segredo-123' }), 'segredo-123'),
    ).toBe(true);
    expect(validarAutorizacao(new Headers({ authorization: 'Bearer errado' }), 'segredo-123')).toBe(
      false,
    );
    expect(
      validarAutorizacao(new Headers({ authorization: 'Bearer segredo-1234' }), 'segredo-123'),
    ).toBe(false);
    expect(validarAutorizacao(new Headers({ authorization: 'Basic abc' }), 'segredo-123')).toBe(
      false,
    );
    expect(validarAutorizacao(new Headers(), 'segredo-123')).toBe(false);
    expect(validarAutorizacao(new Headers({ authorization: 'Bearer ' }), '')).toBe(false);
  });

  test('cabecalhosSupabase omite Authorization para chaves opacas sb_ e mantém para JWT legado', () => {
    const cabecalhosNova = cabecalhosSupabase('sb_secret_teste', { Prefer: 'return=minimal' });
    expect(cabecalhosNova).toEqual({
      apikey: 'sb_secret_teste',
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    });
    expect('Authorization' in cabecalhosNova).toBe(false);

    const jwtLegado = 'eyJhbGciOiJIUzI1NiJ9.legado.jwt';
    const cabecalhosLegada = cabecalhosSupabase(jwtLegado);
    expect(cabecalhosLegada).toEqual({
      apikey: jwtLegado,
      Authorization: `Bearer ${jwtLegado}`,
      'Content-Type': 'application/json',
    });
  });
});

test.describe('Agregação do relatório', () => {
  const agora = new Date('2026-12-27T18:00:00.000Z');
  const acessos: RegistroAcesso[] = [
    criarAcesso({
      id: '1',
      acessado_em: '2026-12-27T17:00:00.000Z',
      visitante_id: 'dhu-id',
      cidade: 'São Paulo',
      regiao: 'SP',
      dispositivo: 'iPhone · Safari',
    }),
    criarAcesso({
      id: '2',
      acessado_em: '2026-12-27T12:00:00.000Z',
      visitante_id: 'dhu-id',
      cidade: 'São Paulo',
      regiao: 'SP',
      dispositivo: 'iPhone · Safari',
    }),
    criarAcesso({
      id: '3',
      acessado_em: '2026-12-26T10:00:00.000Z',
      visitante_id: 'dhu-id',
      cidade: 'Campinas',
      regiao: 'SP',
      dispositivo: 'macOS · Safari',
    }),
    criarAcesso({
      id: '4',
      acessado_em: '2026-12-25T15:00:00.000Z',
      visitante_id: 'amigo-id',
      cidade: 'São Paulo',
      regiao: 'SP',
      dispositivo: 'Android · Chrome',
    }),
    criarAcesso({
      id: '5',
      acessado_em: '2026-12-27T16:00:00.000Z',
      visitante_id: 'previa-id',
      previa: true,
    }),
    criarAcesso({
      id: '6',
      acessado_em: '2026-12-27T16:30:00.000Z',
      visitante_id: 'meu-id',
    }),
    criarAcesso({
      id: '7',
      acessado_em: '2026-11-01T10:00:00.000Z',
      visitante_id: 'antigo-id',
      cidade: 'Curitiba',
      regiao: 'PR',
    }),
  ];

  const visitantes: RegistroVisitante[] = [
    {
      visitante_id: 'dhu-id',
      apelido: 'Dhu',
      ignorado: false,
      atualizado_em: '2026-12-27T17:00:00.000Z',
    },
    {
      visitante_id: 'meu-id',
      apelido: 'Meu celular',
      ignorado: true,
      atualizado_em: '2026-12-27T16:30:00.000Z',
    },
  ];

  test('normalizarPeriodo aceita apenas janelas válidas', () => {
    expect(normalizarPeriodo('24h')).toBe('24h');
    expect(normalizarPeriodo('7d')).toBe('7d');
    expect(normalizarPeriodo('30d')).toBe('30d');
    expect(normalizarPeriodo('tudo')).toBe('tudo');
    expect(normalizarPeriodo('invalido')).toBe('tudo');
    expect(normalizarPeriodo(null)).toBe('tudo');
  });

  test('oculta prévias e ignorados por padrão e agrupa por região e visitante', () => {
    const relatorio = agregarRelatorio(acessos, visitantes, {
      periodo: 'tudo',
      incluirPrevias: false,
      incluirIgnorados: false,
      agora,
    });

    expect(relatorio.resumo).toEqual({
      totalAcessos: 5,
      pessoasUnicas: 3,
      regioesUnicas: 3,
      ultimoAcessoEm: '2026-12-27T17:00:00.000Z',
    });

    expect(relatorio.porRegiao[0]?.rotulo).toBe('São Paulo, SP · BR');
    expect(relatorio.porRegiao[0]?.acessos).toBe(3);
    expect(relatorio.porRegiao[0]?.pessoasUnicas).toBe(2);
    expect(relatorio.porRegiao[0]?.visitantes.map((v) => [v.nome, v.acessos])).toEqual([
      ['Dhu', 2],
      ['Visitante amigo-', 1],
    ]);

    expect(relatorio.porVisitante[0]?.nome).toBe('Dhu');
    expect(relatorio.porVisitante[0]?.acessos).toBe(3);
    expect(relatorio.porVisitante[0]?.dispositivos).toEqual(['iPhone · Safari', 'macOS · Safari']);
    expect(relatorio.porVisitante[0]?.regioes.map((r) => [r.rotulo, r.acessos])).toEqual([
      ['São Paulo, SP · BR', 2],
      ['Campinas, SP · BR', 1],
    ]);
  });

  test('respeita janela de período e inclusão de prévias e ignorados', () => {
    const ultimas24h = agregarRelatorio(acessos, visitantes, {
      periodo: '24h',
      incluirPrevias: false,
      incluirIgnorados: false,
      agora,
    });
    expect(ultimas24h.resumo.totalAcessos).toBe(2);

    const completo = agregarRelatorio(acessos, visitantes, {
      periodo: '30d',
      incluirPrevias: true,
      incluirIgnorados: true,
      agora,
    });
    expect(completo.resumo.totalAcessos).toBe(6);
    expect(completo.acessos.some((a) => a.previa)).toBe(true);
    expect(completo.acessos.some((a) => a.ignorado)).toBe(true);
  });
});
