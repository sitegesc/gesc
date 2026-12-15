-- GESC — esquema inicial do banco (Supabase / Postgres).
--
-- Rodar uma vez no projeto novo: SQL Editor do Supabase → colar e executar
-- (ou `supabase db push` com a CLI). O banco começa vazio: semestres,
-- oficinas, publicações e equipe são cadastrados pelo /admin do site.
--
-- Acesso (RLS):
--   * visitante (anon): lê só conteúdo publicado/ativo; não lê nem grava
--     inscrições — os formulários gravam pelo servidor do site, com a
--     chave secreta;
--   * admin (usuário logado que está em `admins`): lê e edita tudo.

-- ---------------------------------------------------------------------
-- Admins
-- ---------------------------------------------------------------------

create table public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  email      text not null,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins a where a.user_id = (select auth.uid())
  );
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated, service_role;

create or replace function public.tocar_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- Semestres e oficinas (Projeto IDEIA)
-- ---------------------------------------------------------------------

create table public.semestres (
  id                 text primary key
                     generated always as (ano::text || '-' || numero::text) stored,
  ano                smallint not null check (ano >= 2027 and ano <= 2100),
  numero             smallint not null check (numero in (1, 2)),
  data_inicio        date not null,
  sala               text not null default '',
  publicado          boolean not null default false,
  inscricoes_abertas boolean not null default false,
  propostas_abertas  boolean not null default false,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  unique (ano, numero),
  check (extract(year from data_inicio) between ano - 1 and ano)
);

create table public.oficinas (
  id                 uuid primary key default gen_random_uuid(),
  semestre_id        text not null references public.semestres (id) on delete cascade,
  slug               text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  titulo             text not null,
  titulo_curto       text not null,
  descricao          text[] not null default '{}',
  -- 0 = domingo … 6 = sábado (Date.getDay())
  dias_semana        smallint[] not null
                     check (cardinality(dias_semana) > 0 and dias_semana <@ array[0,1,2,3,4,5,6]::smallint[]),
  horario            text not null check (horario ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  duracao_min        smallint not null check (duracao_min between 15 and 600),
  encontros          smallint not null check (encontros between 1 and 60),
  cor                text not null default '#1b5fb0' check (cor ~ '^#[0-9a-fA-F]{6}$'),
  sala               text,
  data_inicio        date,
  -- Turmas por idade: até 9 anos → Turma 1; 10 ou mais → Turma 2.
  por_idade          boolean not null default false,
  descricao_ate9     text[],
  descricao_10mais   text[],
  ordem              integer not null default 0,
  ativa              boolean not null default true,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  unique (semestre_id, slug)
);

create index oficinas_semestre_idx on public.oficinas (semestre_id, ordem);

-- ---------------------------------------------------------------------
-- Publicações e equipe
-- ---------------------------------------------------------------------

create table public.publicacoes (
  slug        text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  tipo        text not null check (tipo in ('post', 'publicacao')),
  titulo      text not null,
  autores     text[] not null default '{}',
  autor_info  text,
  ano         smallint not null,
  data        date,
  categoria   text not null,
  areas       text[] not null default '{}',
  resumo      text not null,
  conteudo    text,
  veiculo     text,
  local       text,
  doi         text,
  publicado   boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table public.bolsistas (
  id         uuid primary key default gen_random_uuid(),
  nome       text not null,
  papel      text not null,
  linha      text not null default '',
  ordem      integer not null default 0,
  ativo      boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.colaboradores (
  id          uuid primary key default gen_random_uuid(),
  nome        text not null,
  instituicao text not null default '',
  area        text not null default '',
  ordem       integer not null default 0,
  ativo       boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Formulários (dados pessoais — só admin lê)
-- ---------------------------------------------------------------------

create table public.inscricoes (
  id               uuid primary key default gen_random_uuid(),
  semestre_id      text not null references public.semestres (id) on delete restrict,
  aluno_nome       text not null,
  idade            smallint not null check (idade between 1 and 120),
  turma            smallint not null check (turma in (1, 2)),
  responsavel_nome text not null,
  telefone         text not null,
  ip_hash          text,
  created_at       timestamptz not null default now()
);

create index inscricoes_semestre_idx on public.inscricoes (semestre_id, created_at desc);

create table public.inscricoes_oficinas (
  inscricao_id    uuid not null references public.inscricoes (id) on delete cascade,
  -- Se a oficina for apagada a inscrição continua, com o título guardado.
  oficina_id      uuid references public.oficinas (id) on delete set null,
  oficina_titulo  text not null,
  dias_semana     smallint[] not null,
  primary key (inscricao_id, oficina_titulo)
);

create index inscricoes_oficinas_oficina_idx on public.inscricoes_oficinas (oficina_id);

create table public.propostas_oficina (
  id                uuid primary key default gen_random_uuid(),
  semestre_id       text references public.semestres (id) on delete set null,
  aluno_unicamp     boolean not null,
  ra                text,
  nome              text not null,
  email             text not null,
  whatsapp          text not null,
  oficina_nome      text not null,
  descricao         text not null,
  dias              text[] not null,
  horario           text not null,
  duracao_horas     numeric(4, 1) not null,
  total_oficinas    smallint not null,
  status            text not null default 'nova'
                    check (status in ('nova', 'em_analise', 'aprovada', 'recusada')),
  ip_hash           text,
  created_at        timestamptz not null default now()
);

create table public.mensagens_contato (
  id          uuid primary key default gen_random_uuid(),
  nome        text not null,
  email       text not null,
  instituicao text,
  area        text,
  mensagem    text not null,
  lida        boolean not null default false,
  ip_hash     text,
  created_at  timestamptz not null default now()
);

create index inscricoes_ip_idx on public.inscricoes (ip_hash, created_at);
create index propostas_ip_idx on public.propostas_oficina (ip_hash, created_at);
create index mensagens_ip_idx on public.mensagens_contato (ip_hash, created_at);

-- ---------------------------------------------------------------------
-- Gatilhos updated_at
-- ---------------------------------------------------------------------

create trigger semestres_updated_at before update on public.semestres
  for each row execute function public.tocar_updated_at();
create trigger oficinas_updated_at before update on public.oficinas
  for each row execute function public.tocar_updated_at();
create trigger publicacoes_updated_at before update on public.publicacoes
  for each row execute function public.tocar_updated_at();
create trigger bolsistas_updated_at before update on public.bolsistas
  for each row execute function public.tocar_updated_at();
create trigger colaboradores_updated_at before update on public.colaboradores
  for each row execute function public.tocar_updated_at();

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------

alter table public.admins              enable row level security;
alter table public.semestres           enable row level security;
alter table public.oficinas            enable row level security;
alter table public.publicacoes         enable row level security;
alter table public.bolsistas           enable row level security;
alter table public.colaboradores       enable row level security;
alter table public.inscricoes          enable row level security;
alter table public.inscricoes_oficinas enable row level security;
alter table public.propostas_oficina   enable row level security;
alter table public.mensagens_contato   enable row level security;

-- Leitura pública só do que está publicado/ativo.
create policy "publico le semestres publicados" on public.semestres
  for select to anon, authenticated using (publicado);
create policy "publico le oficinas ativas" on public.oficinas
  for select to anon, authenticated using (
    ativa and exists (
      select 1 from public.semestres s where s.id = semestre_id and s.publicado
    )
  );
create policy "publico le publicacoes publicadas" on public.publicacoes
  for select to anon, authenticated using (publicado);
create policy "publico le bolsistas ativos" on public.bolsistas
  for select to anon, authenticated using (ativo);
create policy "publico le colaboradores ativos" on public.colaboradores
  for select to anon, authenticated using (ativo);

-- Admin: tudo (as políticas permissivas se somam às de leitura pública).
create policy "admin semestres" on public.semestres
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin oficinas" on public.oficinas
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin publicacoes" on public.publicacoes
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin bolsistas" on public.bolsistas
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin colaboradores" on public.colaboradores
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin inscricoes" on public.inscricoes
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin inscricoes_oficinas" on public.inscricoes_oficinas
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin propostas" on public.propostas_oficina
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin mensagens" on public.mensagens_contato
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- admins: o próprio usuário consegue ver se é admin; a lista inteira só
-- para admins. Incluir/remover admin é feito pelo servidor (chave secreta).
create policy "admin le admins" on public.admins
  for select to authenticated using (
    user_id = (select auth.uid()) or (select public.is_admin())
  );

-- Permissões de tabela (o RLS acima decide as linhas).
grant usage on schema public to anon, authenticated, service_role;
grant select on public.semestres, public.oficinas, public.publicacoes,
  public.bolsistas, public.colaboradores to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant all on all tables in schema public to service_role;

-- Inscrição atômica (inscrição + oficinas escolhidas numa transação).
-- Só o servidor do site chama (service_role).
create or replace function public.registrar_inscricao(
  p_semestre_id text,
  p_aluno_nome text,
  p_idade smallint,
  p_turma smallint,
  p_responsavel_nome text,
  p_telefone text,
  p_ip_hash text,
  p_oficinas jsonb -- [{ "oficina_id": uuid, "titulo": text, "dias": [int] }]
)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  v_id uuid;
begin
  insert into public.inscricoes
    (semestre_id, aluno_nome, idade, turma, responsavel_nome, telefone, ip_hash)
  values
    (p_semestre_id, p_aluno_nome, p_idade, p_turma, p_responsavel_nome, p_telefone, p_ip_hash)
  returning id into v_id;

  insert into public.inscricoes_oficinas (inscricao_id, oficina_id, oficina_titulo, dias_semana)
  select v_id,
         (o ->> 'oficina_id')::uuid,
         o ->> 'titulo',
         array(select jsonb_array_elements_text(o -> 'dias')::smallint)
  from jsonb_array_elements(p_oficinas) as o;

  return v_id;
end;
$$;

revoke execute on function public.registrar_inscricao from public, anon, authenticated;
grant execute on function public.registrar_inscricao to service_role;
