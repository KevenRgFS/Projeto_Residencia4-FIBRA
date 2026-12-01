import { limparDigitos } from "./entradaManual.js";

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const PERFIS_SOLICITACAO = [
  { valor: "analista", rotulo: "Analista" },
  { valor: "gestor", rotulo: "Gestor" },
  { valor: "empresa", rotulo: "Empresa" },
];

const PERFIS_VALIDOS = new Set(PERFIS_SOLICITACAO.map((p) => p.valor));

export const STATUS_DECISAO_VALIDOS = new Set(["aprovada", "recusada"]);

export const MAX_JUSTIFICATIVA = 400;

export function criarEstadoInicialSolicitacao() {
  return {
    nome: "",
    email: "",
    telefone: "",
    cargo: "",
    empresaOrganizacao: "",
    perfilDesejado: "analista",
    justificativa: "",
  };
}

export function validarDecisaoSolicitacao(status) {
  return STATUS_DECISAO_VALIDOS.has(status);
}

export function validarSolicitacaoAcesso(form) {
  const erros = [];
  const nome = String(form?.nome ?? "").trim();
  const email = String(form?.email ?? "").trim().toLowerCase();
  const telefoneDigitos = limparDigitos(form?.telefone);
  const empresa = String(form?.empresaOrganizacao ?? "").trim();
  const perfil = String(form?.perfilDesejado ?? "").trim();
  const justificativa = String(form?.justificativa ?? "").trim();

  if (!nome || nome.length < 3) {
    erros.push("Informe seu Nome completo (mínimo 3 caracteres).");
  }

  if (!email) {
    erros.push("Informe seu E-mail corporativo.");
  } else if (!REGEX_EMAIL.test(email)) {
    erros.push("O E-mail informado é inválido.");
  }

  if (
    telefoneDigitos.length > 0 &&
    telefoneDigitos.length !== 10 &&
    telefoneDigitos.length !== 11
  ) {
    erros.push("O Telefone deve conter 10 ou 11 dígitos (com DDD).");
  }

  if (!empresa) {
    erros.push("Informe sua Empresa ou Sindicato.");
  }

  if (!PERFIS_VALIDOS.has(perfil)) {
    erros.push("Selecione um Perfil desejado válido.");
  }

  if (justificativa.length > MAX_JUSTIFICATIVA) {
    erros.push(`A Justificativa deve ter no máximo ${MAX_JUSTIFICATIVA} caracteres.`);
  }

  return { valido: erros.length === 0, erros };
}

export function montarPayloadSolicitacaoAcesso(form) {
  return {
    nome: String(form.nome ?? "").trim(),
    email: String(form.email ?? "").trim().toLowerCase(),
    telefone: String(form.telefone ?? "").trim() || null,
    cargo: String(form.cargo ?? "").trim() || null,
    empresa_organizacao: String(form.empresaOrganizacao ?? "").trim(),
    perfil_desejado: String(form.perfilDesejado ?? "analista").trim(),
    justificativa: String(form.justificativa ?? "").trim() || null,
  };
}
