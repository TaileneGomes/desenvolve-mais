-- Desenvolve+ — rejeitar e excluir cadastro de professora (2026-12-29)
--
-- Contexto: no painel admin, aprovar funcionava, mas rejeitar não
-- mudava o status na tela. Este script garante no banco que:
--   1. o status aceita 'rejeitada' (e as variantes já usadas);
--   2. somente admin pode excluir um cadastro de professora.
--
-- Rode o script inteiro de uma vez no SQL Editor do Supabase.
-- Ele roda numa transação: ou aplica tudo ou não aplica nada.
-- Excluir o cadastro remove a linha de public.professoras; a conta
-- de login em auth.users continua existindo e pode ser removida
-- depois em Authentication > Users, se for o caso.

begin;

-- 1. Status: troca qualquer check constraint da coluna por uma que
--    aceita todos os valores usados pelo aplicativo.
do $$
declare
  restricao record;
begin
  for restricao in
    select con.conname
    from pg_constraint con
    join pg_class rel on rel.oid = con.conrelid
    join pg_namespace nsp on nsp.oid = rel.relnamespace
    join pg_attribute att
      on att.attrelid = rel.oid
     and att.attnum = any (con.conkey)
    where nsp.nspname = 'public'
      and rel.relname = 'professoras'
      and con.contype = 'c'
      and att.attname = 'status'
  loop
    execute format(
      'alter table public.professoras drop constraint %I',
      restricao.conname
    );
  end loop;
end $$;

alter table public.professoras
  add constraint professoras_status_check
  check (status in ('pendente', 'aprovada', 'aprovado', 'rejeitada', 'rejeitado'));

-- 2. Exclusão de cadastro: permissão + política somente para admin.
grant delete on public.professoras to authenticated;

drop policy if exists "admin_exclui_professoras" on public.professoras;
create policy "admin_exclui_professoras"
  on public.professoras
  for delete
  to authenticated
  using (public.eh_admin());

commit;
