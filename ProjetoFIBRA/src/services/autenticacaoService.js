const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1";
const CHAVE = "fibra_usuario";
const espera = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function entrar(nome, senha) {
  await espera(400);
  if (!senha) throw new Error("Informe a senha.");

  sessionStorage.setItem(CHAVE, nome);
  return { nome };
}

export async function entrarComGoogle() {
  throw new Error("O login com Google ainda não está conectado.");
}

export function estaLogado() {
  return sessionStorage.getItem(CHAVE) !== null;
}

export function sair() {
  sessionStorage.removeItem(CHAVE);
}

export async function solicitarRecuperacaoSenha(email) {
  const emailNormalizado = email.trim().toLowerCase();
  const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!regexEmail.test(emailNormalizado)) {
    throw new Error("Por favor, insira um endereço de e-mail válido.");
  }

  const response = await fetch(`${API_URL}/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: emailNormalizado }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Não foi possível processar a solicitação.");
  }
  return data;
}

export async function redefinirSenha(token, novaSenha) {
  const response = await fetch(`${API_URL}/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, novaSenha }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Token inválido ou expirado.");
  }
  return data;
}