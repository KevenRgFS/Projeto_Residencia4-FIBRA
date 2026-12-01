import test from "node:test";
import assert from "node:assert/strict";
import {
  PERFIS_SOLICITACAO,
  STATUS_DECISAO_VALIDOS,
  criarEstadoInicialSolicitacao,
  validarSolicitacaoAcesso,
  montarPayloadSolicitacaoAcesso,
  validarDecisaoSolicitacao,
} from "./solicitacaoAcesso.js";

test("Solicitação de acesso: perfis permitidos não devem incluir admin", () => {
  const valores = PERFIS_SOLICITACAO.map((p) => p.valor);
  assert.deepEqual(valores, ["analista", "gestor", "empresa"]);
  assert.equal(valores.includes("admin"), false);
  assert.deepEqual([...STATUS_DECISAO_VALIDOS], ["aprovada", "recusada"]);
});

test("Solicitação de acesso: deve validar pedido completo e montar payload sem campo status", () => {
  const form = {
    ...criarEstadoInicialSolicitacao(),
    nome: "  Mariana Costa  ",
    email: "  Mariana.Costa@FIBRA.org.br ",
    telefone: "(61) 99999-1234",
    cargo: "Analista de Inovação",
    empresaOrganizacao: "FIBRA - Hub de Inovação",
    perfilDesejado: "analista",
    justificativa: "Acompanhamento de empresas do setor industrial.",
  };

  const validacao = validarSolicitacaoAcesso(form);
  assert.equal(validacao.valido, true);
  assert.deepEqual(validacao.erros, []);

  const payload = montarPayloadSolicitacaoAcesso(form);
  assert.equal(payload.nome, "Mariana Costa");
  assert.equal(payload.email, "mariana.costa@fibra.org.br");
  assert.equal(payload.telefone, "(61) 99999-1234");
  assert.equal(payload.cargo, "Analista de Inovação");
  assert.equal(payload.empresa_organizacao, "FIBRA - Hub de Inovação");
  assert.equal(payload.perfil_desejado, "analista");
  assert.equal(
    payload.justificativa,
    "Acompanhamento de empresas do setor industrial."
  );
  // Segurança OWASP: cliente nunca envia status
  assert.equal("status" in payload, false);
});

test("Solicitação de acesso: deve rejeitar campos obrigatórios vazios, e-mail inválido, telefone incompleto e perfil admin", () => {
  const res = validarSolicitacaoAcesso({
    nome: "",
    email: "email-invalido",
    telefone: "(61) 999",
    empresaOrganizacao: "",
    perfilDesejado: "admin",
    justificativa: "a".repeat(401),
  });

  assert.equal(res.valido, false);
  assert.ok(res.erros.some((e) => e.includes("Nome")));
  assert.ok(res.erros.some((e) => e.includes("E-mail")));
  assert.ok(res.erros.some((e) => e.includes("Telefone")));
  assert.ok(res.erros.some((e) => e.includes("Empresa")));
  assert.ok(res.erros.some((e) => e.includes("Perfil")));
  assert.ok(res.erros.some((e) => e.includes("400")));
});

test("Decisão de solicitação: deve aceitar apenas aprovada ou recusada", () => {
  assert.equal(validarDecisaoSolicitacao("aprovada"), true);
  assert.equal(validarDecisaoSolicitacao("recusada"), true);
  assert.equal(validarDecisaoSolicitacao("pendente"), false);
  assert.equal(validarDecisaoSolicitacao("admin"), false);
});
