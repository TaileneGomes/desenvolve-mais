-- ============================================================
-- Desenvolve+ — regras de acesso (RLS) de todas as tabelas
--
-- ATENÇÃO: NÃO rode direto em produção sem antes:
--   1) rodar supabase/diagnostico-seguranca.sql e revisar o resultado;
--   2) fazer backup/exportação do projeto;
--   3) testar com contas fictícias (professora aprovada, professora
--      pendente, admin e visitante sem login).
--
-- Este script SUBSTITUI todas as políticas atuais das 6 tabelas do app
-- pelas regras abaixo, porque políticas permissivas se somam: manter
-- uma política antiga aberta anularia estas restrições.
--
-- Regras em linguagem simples:
--   * visitante (anon): lê planejamentos publicados e feedbacks
--     aprovados; envia feedback novo sempre como pendente/oculto;
--   * professora aprovada: acessa SOMENTE as próprias crianças e fichas;
--   * professora pendente/rejeitada: não acessa crianças nem fichas;
--   * admin: aprova professoras, gerencia planejamentos e modera
--     feedbacks. NÃO acessa crianças/fichas (minimização de dados);
--   * ninguém altera fichas já salvas (histórico íntegro); a professora
--     pode exportar e excluir definitivamente os dados da criança.
-- ============================================================

begin;

-- ---------- Funções auxiliares (sem argumentos: só olham auth.uid()) --
create or replace function public.dm_e_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins a where a.user_id = auth.uid()
  );
$$;

create or replace function public.dm_professora_aprovada()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.professoras p
    where p.user_id = auth.uid()
      and lower(coalesce(p.status, '')) in ('aprovada', 'aprovado')
  );
$$;

revoke all on function public.dm_e_admin() from public, anon;
revoke all on function public.dm_professora_aprovada() from public, anon;
grant execute on function public.dm_e_admin() to authenticated;
grant execute on function public.dm_professora_aprovada() to authenticated;

-- ---------- Liga RLS e remove políticas antigas das 6 tabelas --------
do $$
declare
  t text;
  pol record;
begin
  foreach t in array array[
    'admins', 'professoras', 'alunos',
    'registros_desenvolvimento', 'atividades_semanais', 'feedbacks'
  ]
  loop
    execute format('alter table public.%I enable row level security', t);
    for pol in
      select policyname from pg_policies
      where schemaname = 'public' and tablename = t
    loop
      execute format('drop policy %I on public.%I', pol.policyname, t);
    end loop;
    execute format('revoke all on public.%I from public, anon, authenticated', t);
  end loop;
end $$;

-- Sequências de id (quando a coluna id é serial/bigserial)
do $$
declare
  t text;
  seq text;
begin
  foreach t in array array[
    'alunos', 'registros_desenvolvimento', 'atividades_semanais', 'feedbacks'
  ]
  loop
    seq := pg_get_serial_sequence('public.' || t, 'id');
    if seq is not null then
      execute format('grant usage on sequence %s to anon, authenticated', seq);
    end if;
  end loop;
end $$;

-- ---------- admins: cada um só confirma o próprio acesso -------------
grant select on public.admins to authenticated;

create policy dm_admins_select_proprio
  on public.admins for select to authenticated
  using (user_id = auth.uid());
-- Inserir/remover admin: somente pelo painel do Supabase (dona do projeto).

-- ---------- professoras ----------------------------------------------
grant select, update on public.professoras to authenticated;

create policy dm_professoras_select_propria_ou_admin
  on public.professoras for select to authenticated
  using (user_id = auth.uid() or public.dm_e_admin());

-- Só admin muda status; professora não se autoaprova.
create policy dm_professoras_update_admin
  on public.professoras for update to authenticated
  using (public.dm_e_admin())
  with check (
    public.dm_e_admin()
    and lower(coalesce(status, '')) in (
      'pendente', 'aprovada', 'aprovado', 'rejeitada', 'rejeitado'
    )
  );
-- Sem política de INSERT/DELETE: a linha é criada no cadastro
-- (trigger do Supabase Auth) e removida só pela administração/painel.

-- ---------- alunos: somente a professora aprovada dona ----------------
grant select, insert, update, delete on public.alunos to authenticated;

create policy dm_alunos_select_proprio
  on public.alunos for select to authenticated
  using (
    professora_user_id = auth.uid()
    and public.dm_professora_aprovada()
  );

create policy dm_alunos_insert_proprio
  on public.alunos for insert to authenticated
  with check (
    professora_user_id = auth.uid()
    and public.dm_professora_aprovada()
    and char_length(btrim(nome)) between 1 and 150
    and data_nascimento <= current_date
  );

create policy dm_alunos_update_proprio
  on public.alunos for update to authenticated
  using (
    professora_user_id = auth.uid()
    and public.dm_professora_aprovada()
  )
  with check (
    professora_user_id = auth.uid()
    and public.dm_professora_aprovada()
  );

create policy dm_alunos_delete_proprio
  on public.alunos for delete to authenticated
  using (
    professora_user_id = auth.uid()
    and public.dm_professora_aprovada()
  );

-- ---------- registros_desenvolvimento ---------------------------------
grant select, insert, delete on public.registros_desenvolvimento to authenticated;

create policy dm_registros_select_proprio
  on public.registros_desenvolvimento for select to authenticated
  using (
    professora_user_id = auth.uid()
    and public.dm_professora_aprovada()
  );

-- A ficha precisa pertencer à professora E a uma criança dela.
create policy dm_registros_insert_proprio
  on public.registros_desenvolvimento for insert to authenticated
  with check (
    professora_user_id = auth.uid()
    and public.dm_professora_aprovada()
    and exists (
      select 1 from public.alunos a
      where a.id = aluno_id
        and a.professora_user_id = auth.uid()
    )
  );

create policy dm_registros_delete_proprio
  on public.registros_desenvolvimento for delete to authenticated
  using (
    professora_user_id = auth.uid()
    and public.dm_professora_aprovada()
  );
-- Sem UPDATE: ficha salva não é editada; corrige-se com nova ficha
-- ou exclui-se a criança inteira.

-- ---------- atividades_semanais ---------------------------------------
grant select on public.atividades_semanais to anon, authenticated;
grant insert, update, delete on public.atividades_semanais to authenticated;

create policy dm_atividades_select_publicado_ou_admin
  on public.atividades_semanais for select to anon, authenticated
  using (publicado = true or public.dm_e_admin());

create policy dm_atividades_insert_admin
  on public.atividades_semanais for insert to authenticated
  with check (public.dm_e_admin());

create policy dm_atividades_update_admin
  on public.atividades_semanais for update to authenticated
  using (public.dm_e_admin())
  with check (public.dm_e_admin());

create policy dm_atividades_delete_admin
  on public.atividades_semanais for delete to authenticated
  using (public.dm_e_admin());

-- ---------- feedbacks --------------------------------------------------
grant select, insert on public.feedbacks to anon;
grant select, insert, update, delete on public.feedbacks to authenticated;

-- Público só lê feedback aprovado e publicado; admin lê todos.
create policy dm_feedbacks_select_aprovado_ou_admin
  on public.feedbacks for select to anon, authenticated
  using (
    (publicado = true and status = 'aprovado')
    or public.dm_e_admin()
  );

-- Feedback novo entra SEMPRE pendente e oculto, mesmo que alguém
-- tente enviar publicado=true direto pela API.
create policy dm_feedbacks_insert_publico_pendente
  on public.feedbacks for insert to anon, authenticated
  with check (
    char_length(btrim(nome_professora)) between 1 and 100
    and char_length(btrim(feedback)) between 1 and 2000
    and tipo_feedback in ('Sugestão', 'Elogio', 'Problema', 'Nova atividade')
    and avaliacao between 1 and 5
    and coalesce(publicado, false) = false
    and coalesce(status, 'pendente') = 'pendente'
  );

create policy dm_feedbacks_update_admin
  on public.feedbacks for update to authenticated
  using (public.dm_e_admin())
  with check (public.dm_e_admin());

create policy dm_feedbacks_delete_admin
  on public.feedbacks for delete to authenticated
  using (public.dm_e_admin());

commit;

-- Conferência rápida depois de rodar:
-- select tablename, policyname, cmd, roles from pg_policies
-- where schemaname = 'public' order by tablename, policyname;
