# Segurança — Desenvolve+

Checklist operacional. A proteção dos dados depende principalmente das
regras do banco (RLS): a chave *publishable* do Supabase é pública por
desenho e vai dentro do aplicativo; quem impede um usuário de ver os
dados de outro é o RLS, não o código da tela.

## Banco de dados (Supabase)

- [x] Rodar `supabase/diagnostico-seguranca.sql` (somente leitura) e
      revisar políticas/permissões atuais. Feito em 2026-12-28: RLS
      ligado nas 6 tabelas; professora só acessa as próprias
      crianças/fichas e só aprovada; admin não acessa fichas.
      Problemas encontrados: política antiga de feedback permitia
      publicar sem moderação; faltava DELETE de crianças/fichas e de
      feedback; permissões TRUNCATE/REFERENCES/TRIGGER para
      anon/authenticated; tabela antiga `atividades` residual; quatro
      gatilhos redundantes de cadastro de professora.
- [x] Fazer backup/exportação antes de mudar regras. Feito em
      2026-12-28 (CSV das tabelas, guardados fora do repositório).
- [x] Rodar `supabase/ajustes-seguranca.sql` (correções mínimas do
      diagnóstico). Aplicado em 2026-12-28 e conferido: política de
      feedback sem moderação removida, DELETE liberado para
      alunos/fichas/feedback, TRUNCATE revogado, um gatilho de
      cadastro restante.
- [x] Rodar `supabase/ajustes-admin-professoras.sql`: garante que o
      status aceita `rejeitada` e que somente admin exclui cadastro
      de professora (botões Rejeitar/Revogar/Excluir no painel).
      Aplicado em 2026-12-29; rejeitar cadastro de teste funcionou
      no app publicado.
- [ ] Testar com contas fictícias: visitante, professora pendente,
      professora aprovada (tentar ler criança de outra conta deve
      falhar) e admin (não deve ler fichas).
      `supabase/seguranca-rls.sql` fica como referência de conjunto
      completo de políticas, caso um dia seja preciso recriar tudo.
- [x] Confirmar que existe trigger criando a linha em
      `public.professoras` no cadastro, sempre com status pendente.
      Confirmado em 2026-12-28 (quatro gatilhos equivalentes; o
      script de ajustes mantém um).
- [ ] Nunca colocar a chave *secret*/service_role no código, no `.env`
      versionado ou no navegador. Se ela já vazou algum dia, rotacionar.
- [ ] Projeto pausado por inatividade: reativar e conferir se os dados
      estão íntegros; avaliar plano com backup automático.

## Autenticação

- [ ] Confirmar e-mail obrigatório no cadastro (Supabase Auth).
- [ ] Senha mínima de 8 caracteres nas configurações do Supabase
      (a tela já pede 8 no cadastro e na troca de senha).
- [ ] URLs de redirecionamento permitidas: somente os domínios reais
      do aplicativo (recuperação de senha).
- [ ] Avaliar CAPTCHA/rate limit do Supabase contra cadastro em massa.
- [ ] Conta admin com senha forte, única, e MFA quando disponível.
- [ ] Revisar periodicamente quem está em `public.admins` e quais
      professoras estão aprovadas; revogar quem saiu da escola/projeto.

## Código e publicação

- [ ] `.env` fora do Git (só `.env.example`); conferir histórico se
      algum segredo já foi versionado.
- [ ] CI verde (`.github/workflows/ci.yml`: testes + build) antes de
      publicar; proteger a branch `main` no GitHub.
- [ ] Atualizar dependências (`npm audit`) com regularidade.
- [ ] Cabeçalhos de segurança na hospedagem (`vercel.json`): CSP,
      `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`.
- [ ] Área admin fora do menu público (acesso por `?admin=1`); isso é
      só redução de exposição — a proteção real é login + RLS.

## Uso no dia a dia

- Professoras: sair da conta em computador compartilhado; não
  compartilhar senha; cadastrar só o necessário de cada criança.
- Administração: aprovar apenas professoras conhecidas/vinculadas;
  moderar feedbacks removendo dados pessoais de crianças que alguém
  tenha escrito no comentário.
