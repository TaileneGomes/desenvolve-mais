# Desenvolve+

Apoio pedagógico à linguagem e ao desenvolvimento infantil. Desenvolvimento do aplicativo: Tailene Gomes.
Tabela de marcos e plano semanal: Diessica e turma.

Áreas do aplicativo: conceito de linguagem, marcos do desenvolvimento,
atividades da semana, feedback moderado, área da professora (cadastro com
aprovação, alunos e fichas de observação) e área administrativa
(`?admin=1`, fora do menu público).

## Rodar no VS Code
Requisitos: **Node 20.19 ou superior** (`node -v`). Baixe em https://nodejs.org (versão LTS).

1. Abra **esta pasta** (a que contém `package.json` e `index.html`) com *File > Open Folder*.
   Não abra a pasta de fora: ela não tem `index.html` e o navegador mostra "404".
2. Terminal do VS Code (`Ctrl+'`):
   ```
   npm install
   npm run dev
   ```
3. Abra o endereço mostrado (normalmente http://localhost:5173).

Se mudar o `.env`, pare (`Ctrl+C`) e rode `npm run dev` de novo.
O `.env` **não** vai para o Git; use `.env.example` como modelo.

## Banco de dados (Supabase)
- Tabelas: `professoras`, `alunos`, `registros_desenvolvimento`,
  `atividades_semanais`, `feedbacks` e `admins`. Ou seja: **dados de
  alunos e fichas são gravados no Supabase**, vinculados à conta da
  professora aprovada. Leia `PRIVACIDADE.md` antes de cadastrar crianças
  reais.
- A chave em `src/supabase.js`/`.env` é a *publishable* (pública por
  desenho). Nunca coloque a *secret*/service_role no código ou no
  navegador. Quem protege os dados é o RLS do banco.
- Antes de mudar qualquer regra: rode `supabase/diagnostico-seguranca.sql`
  (somente leitura), faça backup e só então aplique
  `supabase/seguranca-rls.sql`, testando com contas fictícias.
  `supabase/feedbacks.sql` é o script antigo, só da tabela de feedbacks.
- Checklist completo em `SEGURANCA.md`.

## Testes
```
npm test                               # lógica de feedback e privacidade (sem rede)
npm run build && npm run test:e2e      # navegador + Supabase simulado (precisa do Chromium: defina CHROMIUM_PATH)
```
O GitHub roda testes e build a cada push/pull request
(`.github/workflows/ci.yml`).

## Estrutura
- `src/conteudo/` textos do material (marcos, plano semanal, conceitos) — **não reescrever sem conferir com o documento**.
- `src/feedback.js` regra de envio; `src/supabase.js` cliente;
  `src/privacidade.js` versão do aviso e nome público do feedback;
  `src/views/PrivacidadePage.jsx` aviso exibido no aplicativo.
- `src/ProfessorAuth.jsx` cadastro/login da professora;
  `src/ProfessorDashboard.jsx` alunos, fichas, exportação e exclusão;
  `src/Admin.jsx` aprovações, planejamentos e moderação.
- Desativados (código preservado, fora da navegação): Hoje/Alunos antigos
  (`views/HojeView.jsx`, `componentes/StudentForm.jsx`, `armazenamento.js`,
  `conteudo/dificuldades.js`, `conteudo/dadosExemplo.js`). O banco de
  sugestões por dificuldade foi escrito por IA, sem fonte: não publicar
  sem revisão profissional.
