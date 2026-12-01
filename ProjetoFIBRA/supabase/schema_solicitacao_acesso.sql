-- Migração idempotente para o fluxo de Solicitação de Acesso e aprovação em Configurações.
-- Execute este script uma única vez no SQL Editor do projeto Supabase.
-- Nenhum dado existente é apagado ou sobrescrito.

create table if not exists public.solicitacao_acesso (
  id_solicitacao      bigserial   primary key,
  nome                text        not null,
  email               text        not null,
  telefone            text,
  cargo               text,
  empresa_organizacao text        not null,
  perfil_desejado     text        not null
                      check (perfil_desejado in ('analista', 'gestor', 'empresa')),
  justificativa       text,
  status              text        not null default 'pendente'
                      check (status in ('pendente', 'aprovada', 'recusada')),
  criado_em           timestamptz not null default now(),
  avaliado_em         timestamptz
);

-- Impede solicitações duplicadas pendentes para o mesmo e-mail (case-insensitive)
create unique index if not exists idx_solicitacao_acesso_email_pendente
  on public.solicitacao_acesso (lower(email))
  where status = 'pendente';

alter table public.solicitacao_acesso enable row level security;

-- Política de inserção para visitantes: sempre exige status = 'pendente'
drop policy if exists "solicitacao_acesso_insercao" on public.solicitacao_acesso;
create policy "solicitacao_acesso_insercao"
  on public.solicitacao_acesso
  for insert
  to anon
  with check (status = 'pendente');

-- Políticas de leitura e avaliação (padrão de desenvolvimento do projeto atual sem Supabase Auth).
-- IMPORTANTE (OWASP / Produção): ao ativar Supabase Auth, troque 'to anon' abaixo
-- por 'to authenticated' com verificação de perfil 'admin' na tabela public.usuario.
drop policy if exists "solicitacao_acesso_leitura" on public.solicitacao_acesso;
create policy "solicitacao_acesso_leitura"
  on public.solicitacao_acesso
  for select
  to anon
  using (true);

drop policy if exists "solicitacao_acesso_edicao" on public.solicitacao_acesso;
create policy "solicitacao_acesso_edicao"
  on public.solicitacao_acesso
  for update
  to anon
  using (true)
  with check (status in ('pendente', 'aprovada', 'recusada'));
