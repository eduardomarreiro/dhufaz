-- Depoimentos: o que os Convidados escrevem pelo Convite (ver docs/adr/0002).
-- O público anônimo só insere. Ler, editar e apagar exigem a chave privada.
-- Os limites de tamanho acompanham `src/app/depoimentos/depoimento.ts`.

create table public.depoimentos (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (nome ~ '\S' and char_length(nome) <= 60),
  texto text not null check (texto ~ '\S' and char_length(texto) <= 800),
  -- Só o nome que o próprio Convite gera para a foto deste Depoimento.
  caminho_da_foto text check (caminho_da_foto = id::text || '.jpg'),
  visivel boolean not null default true,
  criado_em timestamptz not null default now()
);

alter table public.depoimentos enable row level security;

revoke all on public.depoimentos from anon, authenticated;
-- Por coluna: o público não escolhe `visivel` nem `criado_em`.
grant insert (id, nome, texto, caminho_da_foto) on public.depoimentos to anon;
grant all on public.depoimentos to service_role;

create policy "o Convite insere Depoimentos"
  on public.depoimentos for insert to anon
  with check (true);

-- Balde privado: só JPEG e no máximo 1 MB (a foto já chega reduzida).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos-dos-depoimentos', 'fotos-dos-depoimentos', false, 1048576, array['image/jpeg']);

create policy "o Convite envia fotos"
  on storage.objects for insert to anon
  with check (
    bucket_id = 'fotos-dos-depoimentos'
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$'
  );
