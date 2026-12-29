import test from "node:test";
import assert from "node:assert/strict";
import { nomePublico, VERSAO_PRIVACIDADE } from "../src/privacidade.js";

test("feedback público mostra só o primeiro nome", () => {
  assert.equal(nomePublico("Maria Silva Souza"), "Maria");
  assert.equal(nomePublico("  Ana  "), "Ana");
  assert.equal(nomePublico(""), "Professora");
  assert.equal(nomePublico(null), "Professora");
});

test("versão do aviso de privacidade está definida", () => {
  assert.match(VERSAO_PRIVACIDADE, /^\d{4}-\d{2}-\d{2}$/);
});
