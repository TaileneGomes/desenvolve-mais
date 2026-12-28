// Versão do aviso de privacidade aceito no cadastro da professora.
// Ao mudar o texto de forma relevante, aumente a versão e peça novo aceite.
export const VERSAO_PRIVACIDADE = "2026-12-28";

// Nome exibido publicamente nos feedbacks aprovados: só o primeiro nome.
// O nome completo fica apenas para a equipe, na moderação.
export function nomePublico(nome) {
  const primeiro = String(nome ?? "").trim().split(/\s+/)[0];
  return primeiro || "Professora";
}
