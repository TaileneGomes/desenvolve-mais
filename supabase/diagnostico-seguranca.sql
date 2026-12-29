-- ============================================================
-- Desenvolve+ — diagnóstico de segurança (SOMENTE LEITURA)
-- Rode no Supabase: SQL Editor > New query > cole > Run.
-- Não altera nada e não retorna dados de crianças/professoras,
-- apenas a estrutura de tabelas, políticas e permissões.
-- Envie o resultado para revisão antes de rodar seguranca-rls.sql.
-- ============================================================

-- 1) RLS está ligado em cada tabela?
select
  c.relname as tabela,
  c.relrowsecurity as rls_ligado,
  c.relforcerowsecurity as rls_forcado
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname in (
    'admins', 'professoras', 'alunos',
    'registros_desenvolvimento', 'atividades_semanais', 'feedbacks'
  )
order by c.relname;

-- 2) Políticas atuais (políticas permissivas se somam: uma política
--    aberta anula as restrições das outras)
select
  tablename as tabela,
  policyname as politica,
  cmd as operacao,
  roles as papeis,
  qual as condicao_leitura,
  with_check as condicao_escrita
from pg_policies
where schemaname = 'public'
order by tablename, policyname;

-- 3) Permissões diretas concedidas a anon/authenticated
select
  table_name as tabela,
  grantee as papel,
  privilege_type as permissao
from information_schema.role_table_grants
where table_schema = 'public'
  and grantee in ('anon', 'authenticated', 'public')
order by table_name, grantee, privilege_type;

-- 4) Colunas reais de cada tabela (para conferir o que o código espera)
select
  table_name as tabela,
  column_name as coluna,
  data_type as tipo,
  is_nullable as aceita_nulo,
  column_default as padrao
from information_schema.columns
where table_schema = 'public'
  and table_name in (
    'admins', 'professoras', 'alunos',
    'registros_desenvolvimento', 'atividades_semanais', 'feedbacks'
  )
order by table_name, ordinal_position;

-- 5) Triggers (ex.: o que cria a linha em public.professoras no cadastro)
select
  event_object_table as tabela,
  trigger_name as trigger,
  event_manipulation as evento,
  action_timing as momento
from information_schema.triggers
where trigger_schema in ('public', 'auth')
order by event_object_table, trigger_name;

-- 6) Funções próprias no schema public (security definer merece revisão)
select
  p.proname as funcao,
  p.prosecdef as security_definer,
  pg_get_function_identity_arguments(p.oid) as argumentos
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
order by p.proname;
