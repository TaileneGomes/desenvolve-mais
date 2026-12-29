# Privacidade — Desenvolve+

Documento de trabalho da equipe. O aviso exibido no aplicativo fica em
`src/views/PrivacidadePage.jsx` (versão em `src/privacidade.js`).

> **Antes de usar com crianças reais:** preencher os itens marcados com
> `[PREENCHER]`, revisar com a escola/coordenação e, se possível, com
> orientação jurídica. Este documento não é parecer jurídico.

## Papéis

- **Controlador dos dados:** [PREENCHER — pessoa, escola ou projeto
  responsável por decidir o uso dos dados]
- **Canal de contato para privacidade:** [PREENCHER — e-mail ou canal
  oficial para pedidos de acesso, correção e exclusão]
- **Encarregado/DPO (se houver):** [PREENCHER ou "não se aplica"]
- **Operadores/serviços:** Supabase (autenticação e banco de dados),
  hospedagem do site (ex.: Vercel) e Google Fonts (fontes da interface).
  Avaliar hospedar as fontes no próprio site para reduzir chamadas a
  terceiros.

## Dados tratados

| De quem | Dados | Finalidade |
| --- | --- | --- |
| Professora | nome, escola, e-mail, senha (via Supabase Auth), status de aprovação | conta e acesso à área da professora |
| Criança | nome, data de nascimento; opcionais: escola, turma, observações | identificar a criança e calcular a faixa etária |
| Criança | fichas de observação (respostas, sinais de alerta, observações, acompanhamento) | acompanhamento pedagógico ao longo do tempo |
| Visitante/professora | nome, comentário e avaliação do feedback | melhorar o aplicativo; publicação só após moderação e só com o primeiro nome |

Não coletar: CPF, endereço, telefone, foto, documentos ou diagnóstico.
Observações devem conter só o necessário para a finalidade pedagógica.

## Base e autorização (crianças)

Dados de crianças e adolescentes têm proteção reforçada na LGPD
(art. 14). A escola/professora só deve cadastrar uma criança com
autorização dos responsáveis ou outra base válida definida pelo
controlador, registrando essa autorização fora do aplicativo (ex.:
ficha da escola). O aceite no cadastro da professora e a confirmação
ao cadastrar cada criança são lembretes desse compromisso, não
substituem a autorização dos responsáveis.

## Quem acessa

- Professora aprovada: somente as próprias crianças e fichas
  (regras em `supabase/seguranca-rls.sql`).
- Administração: cadastros de professoras, planejamentos e feedbacks.
  Não acessa crianças/fichas pelo aplicativo.
- Público: conteúdos pedagógicos, planejamentos publicados e feedbacks
  aprovados (primeiro nome apenas).

## Retenção e exclusão

- [PREENCHER — prazo: ex. excluir/inativar ao fim do ano letivo ou
  quando a criança sair da escola, salvo obrigação de guarda]
- A professora pode exportar os dados de uma criança e excluir
  definitivamente cadastro e fichas na área da professora.
- Exclusão de conta de professora: [PREENCHER — procedimento manual
  pela administração, incluindo o que acontece com as fichas dela]
- Backups do Supabase seguem o prazo do plano contratado; exclusões
  podem permanecer em backup até a rotação dele. [confirmar plano]

## Direitos e pedidos

Pedidos de acesso, correção, exportação ou exclusão devem ser
respondidos pelo canal de contato acima, conferindo a identidade de
quem pede e o vínculo com a criança/escola antes de entregar dados.

## Incidentes

Se houver suspeita de acesso indevido: trocar senhas de admin,
revogar sessões no Supabase, preservar registros do ocorrido e avaliar
a comunicação à ANPD e aos titulares conforme a LGPD. Registrar aqui
data, alcance e providências de cada incidente.
