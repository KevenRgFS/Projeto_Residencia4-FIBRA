import { requisitarApi } from "./apiService";

const TOKEN_KEY = "fibra_token";
const USER_KEY = "fibra_usuario";

export async function entrar(email, senha) {
  const resposta = await requisitarApi("/auth/login", {
    metodo: "POST",
    corpo: { email, password: senha },
  });

  if (!resposta?.token || !resposta?.user?.id || !resposta.user.role) {
    throw new Error("A API retornou uma resposta de login inválida.");
  }

  sessionStorage.setItem(TOKEN_KEY, resposta.token);
  salvarUsuario(resposta.user);
  return resposta.user;
}

export function estaLogado() {
  const usuario = obterUsuario();
  return Boolean(
    sessionStorage.getItem(TOKEN_KEY)
    && usuario
    && typeof usuario === "object"
    && usuario.id
    && usuario.role
  );
}

export function obterUsuario() {
  const armazenado = sessionStorage.getItem(USER_KEY);
  if (!armazenado) return null;

  try {
    return JSON.parse(armazenado);
  } catch {
    sair();
    return null;
  }
}

export function salvarUsuario(usuario) {
  sessionStorage.setItem(USER_KEY, JSON.stringify(usuario));
  window.dispatchEvent(new Event("fibra:usuario-atualizado"));
}

export function sair() {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
}

export async function solicitarRecuperacaoSenha(email) {
  const emailNormalizado = email.trim().toLowerCase();
  const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!regexEmail.test(emailNormalizado)) {
    throw new Error("Por favor, insira um endereço de e-mail válido.");
  }

  return requisitarApi("/auth/forgot-password", {
    metodo: "POST",
    corpo: { email: emailNormalizado },
  });
}

export async function redefinirSenha(token, novaSenha) {
  return requisitarApi("/auth/reset-password", {
    metodo: "POST",
    corpo: { token, novaSenha },
  });
}
