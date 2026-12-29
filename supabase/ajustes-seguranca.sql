-- Desenvolve+ — ajustes mínimos de segurança (2026-12-28)
--
-- Baseado no diagnóstico real do banco (diagnostico-seguranca.sql).
-- O RLS já estava ligado nas 6 tabelas e a maior parte das políticas
-- estava correta; este script corrige só os pontos encontrados:
--
-- 1. Feedback: remove a política antiga que permitia enviar feedback
--    já publicado/aprovado, furando a moderação.
-- 2. Feedback: leitura dos publicados também para usuária logada
--    (hoje só visitante lê; professora logada não vê a lista pública).
-- 3. Exclusão definitiva: cria permissão + política de DELETE das
--    próprias crianças/fichas (professora aprovada) e de feedback
--    pelo admin. Sem isso os botões de excluir são recusados.
-- 4. Remove política duplicada de leitura do próprio cadastro.
-- 5. Revoga permissões desnecessárias (TRUNCATE/REFERENCES/TRIGGER e
--    acessos de visitante a tabelas internas). TRUNCATE ignora RLS,
--    então não deve ficar com anon/authenticated.
-- 6. Tabela antiga `atividades`: tranca o acesso pela API (o app usa
--    `atividades_semanais`). Os dados não são apagados.
-- 7. Gatilhos de cadastro: mantém um dos quatro que criam a linha em
--    professoras como pendente e remove os redundantes.
--
-- ANTES de rodar: fazer backup/exportação do banco.
-- DEPOIS de rodar: testar com contas fictícias (visitante, professora
-- pendente, professora aprovada tentando ler criança de outra conta,
-- admin tentando ler fichas — tudo isso deve falhar) e confirmar que
-- cadastro de professora, feedback público e exclusão funcionam.
--
-- Rode o script inteiro de uma vez no SQL Editor: ele roda numa
-- transação, então ou aplica tudo ou não aplica nada.

begin;

-- 1. Feedback: fechar o furo da moderação -------------------------------
drop policy if exists "Permitir envio de feedback" on public.feedbacks;

-- 2. Feedback: publicados legíveis também logada ------------------------
drop policy if exists "feedbacks_ler_publicados" on public.feedbacks;
create policy "feedbacks_ler_publicados"
  on public.feedbacks
  for select
  to anon, authenticated
  using (publicado = true);

-- 3. Exclusão definitiva -------------------------------------------------
grant delete on public.alunos to authenticated;
grant delete on public.registros_desenvolvimento to authenticated;
grant delete on public.feedbacks to authenticated;

drop policy if exists "alunos_professora_delete" on public.alunos;
create policy "alunos_professora_delete"
  on public.alunos
  for delete
  to authenticated
  using (
    professora_user_id = (select auth.uid())
    and exists (
      select 1 from public.professoras p
      where p.user_id = (select auth.uid())
        and p.status in ('aprovada', 'aprovado')
    )
  );

drop policy if exists "registros_professora_delete"
  on public.registros_desenvolvimento;
create policy "registros_professora_delete"
  on public.registros_desenvolvimento
  for delete
  to authenticated
  using (
    professora_user_id = (select auth.uid())
    and exists (
      select 1 from public.professoras p
      where p.user_id = (select auth.uid())
        and p.status in ('aprovada', 'aprovado')
    )
  );
-- Feedback: a política "feedbacks_admin_total" (ALL, eh_admin()) já
-- cobre o DELETE; faltava só a permissão concedida acima.

-- 4. Política duplicada ---------------------------------------------------
drop policy if exists "professora_consulta_proprio_cadastro"
  on public.professoras;
-- Fica "professora_consulta_proprio_perfil" (própria conta ou admin).

-- 5. Permissões mínimas ---------------------------------------------------
revoke truncate, references, trigger
  on public.admins, public.professoras, public.alunos,
     public.registros_desenvolvimento, public.feedbacks
  from anon, authenticated;

revoke all on public.admins from anon;
revoke all on public.professoras from anon;
revoke all on public.alunos from anon;
revoke all on public.registros_desenvolvimento from anon;
revoke delete on public.professoras from authenticated;

-- 6. Tabela antiga `atividades` -------------------------------------------
revoke all on public.atividades from anon, authenticated;

-- 7. Gatilhos redundantes de cadastro --------------------------------------
-- Todos criam a professora como 'pendente' e ignoram duplicação.
-- Mantém "registrar_professora_apos_cadastro".
drop trigger if exists ao_criar_professora on auth.users;
drop trigger if exists criar_perfil_professora on auth.users;
drop trigger if exists criar_professora_apos_cadastro on auth.users;

commit;
