-- Registro silencioso de acessos ao site e metadados opcionais de visitantes.
-- Somente a service_role (usada pelas Vercel Functions) pode ler ou escrever.

create table if not exists public.acessos (
  id uuid primary key default gen_random_uuid(),
  acessado_em timestamptz not null default now(),
  visitante_id text not null,
  ip_hash text not null,
  pais text,
  regiao text,
  cidade text,
  fuso text,
  caminho text not null default '/',
  tela text not null check (tela in ('contagem-regressiva', 'perfil')),
  previa boolean not null default false,
  dispositivo text,
  origem text
);

create index if not exists acessos_acessado_em_idx
  on public.acessos (acessado_em desc);

create index if not exists acessos_visitante_id_idx
  on public.acessos (visitante_id);

create index if not exists acessos_regiao_idx
  on public.acessos (pais, regiao, cidade);

create table if not exists public.visitantes (
  visitante_id text primary key,
  apelido text,
  ignorado boolean not null default false,
  atualizado_em timestamptz not null default now()
);

alter table public.acessos enable row level security;
alter table public.visitantes enable row level security;
