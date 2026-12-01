-- Migração idempotente alinhada ao schema real do Supabase.
-- Execute este script uma única vez no SQL Editor do projeto Supabase.
-- Nenhum dado existente é apagado ou sobrescrito.
--
-- Nota: a tabela public.endereco (id_empresa, cep, logradouro, regiao_administrativa),
-- as colunas formato/periodicidade/status em public.evento,
-- a coluna local em public.relatorio_evento e id_evento em public.participacao
-- JÁ EXISTEM no banco e são usadas diretamente pelo código.

-- 1. Tabela empresa: campos de contato e engajamento que ainda não existem
alter table public.empresa
  add column if not exists contato_empresa text,
  add column if not exists nivel_maturidade text,
  add column if not exists data_cadastro date default current_date,
  add column if not exists origem_cadastro text;

-- 2. Tabela evento: categoria e flag gera_negocios
alter table public.evento
  add column if not exists categoria text,
  add column if not exists gera_negocios boolean not null default false;

-- 3. Tabela relatorio_evento: vínculo com evento, edição, horário, formato e responsável
alter table public.relatorio_evento
  add column if not exists id_evento bigint references public.evento (id_evento) on delete set null,
  add column if not exists edicao text,
  add column if not exists horario text,
  add column if not exists formato text,
  add column if not exists responsavel_registro text;

-- 4. Tabela participacao: vínculo com relatório e dados individuais do participante
alter table public.participacao
  add column if not exists id_relatorio bigint references public.relatorio_evento (id_relatorio) on delete cascade,
  add column if not exists nome_participante text,
  add column if not exists cargo text,
  add column if not exists email text,
  add column if not exists telefone text;

-- Permite o status 'ausente' na tabela participacao (seja ENUM ou CHECK constraint).
do $$
declare
  enum_type_name text;
  constraint_name text;
begin
  -- Caso a coluna status use um tipo ENUM do PostgreSQL
  select t.typname into enum_type_name
  from pg_attribute a
  join pg_class c on c.oid = a.attrelid
  join pg_namespace n on n.oid = c.relnamespace
  join pg_type t on t.oid = a.atttypid
  where n.nspname = 'public'
    and c.relname = 'participacao'
    and a.attname = 'status'
    and t.typtype = 'e';

  if enum_type_name is not null then
    execute format('alter type public.%I add value if not exists ''ausente''', enum_type_name);
  end if;

  -- Caso a coluna status use uma CHECK constraint
  select con.conname into constraint_name
  from pg_constraint con
  join pg_class tbl on tbl.oid = con.conrelid
  join pg_namespace ns on ns.oid = tbl.relnamespace
  where ns.nspname = 'public'
    and tbl.relname = 'participacao'
    and con.contype = 'c'
    and pg_get_constraintdef(con.oid) ilike '%status%';

  if constraint_name is not null then
    execute format('alter table public.participacao drop constraint %I', constraint_name);
    execute 'alter table public.participacao add constraint participacao_status_check check (status in (''inscrito'', ''presente'', ''ausente'', ''concluiu'', ''cancelou''))';
  end if;
end $$;

-- 5. Políticas RLS (mesmo padrão usado em empresa e envios) para permitir leitura e gravação pelo frontend
do $$
declare
  tabela text;
begin
  foreach tabela in array array['endereco', 'evento', 'relatorio_evento', 'participacao'] loop
    execute format('alter table public.%I enable row level security', tabela);
    execute format('drop policy if exists "%s_leitura" on public.%I', tabela, tabela);
    execute format('create policy "%s_leitura" on public.%I for select to anon using (true)', tabela, tabela);
    execute format('drop policy if exists "%s_insercao" on public.%I', tabela, tabela);
    execute format('create policy "%s_insercao" on public.%I for insert to anon with check (true)', tabela, tabela);
    execute format('drop policy if exists "%s_edicao" on public.%I', tabela, tabela);
    execute format('create policy "%s_edicao" on public.%I for update to anon using (true) with check (true)', tabela, tabela);
  end loop;
end $$;

