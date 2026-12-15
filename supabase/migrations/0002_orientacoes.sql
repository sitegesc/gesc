-- Orientações (IC, IC no ensino médio, mestrado, doutorado) do GESC.
-- Aparecem na página /equipe, separadas em "em andamento" e "concluídas".

create table public.orientacoes (
  id           uuid primary key default gen_random_uuid(),
  estudantes   text[] not null check (cardinality(estudantes) > 0),
  titulo       text not null,
  tipo         text not null check (tipo in ('ic', 'ic_em', 'mestrado', 'doutorado')),
  situacao     text not null default 'andamento' check (situacao in ('andamento', 'concluida')),
  curso        text,
  instituicao  text,
  fomento      text[] not null default '{}',
  ano_inicio   smallint check (ano_inicio between 1990 and 2100),
  ano_fim      smallint check (ano_fim between 1990 and 2100),
  -- Orientador principal; pode faltar quando o GESC só coorienta e o
  -- orientador é de outra instituição.
  orientador   text,
  coorientador text,
  check (orientador is not null or coorientador is not null),
  ordem        integer not null default 0,
  ativo        boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create trigger orientacoes_updated_at before update on public.orientacoes
  for each row execute function public.tocar_updated_at();

alter table public.orientacoes enable row level security;

create policy "publico le orientacoes ativas" on public.orientacoes
  for select to anon, authenticated using (ativo);
create policy "admin orientacoes" on public.orientacoes
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

grant select on public.orientacoes to anon;
grant select, insert, update, delete on public.orientacoes to authenticated;
grant all on public.orientacoes to service_role;
