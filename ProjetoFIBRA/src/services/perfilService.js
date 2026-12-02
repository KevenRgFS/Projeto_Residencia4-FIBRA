import { requisitarApi } from "./apiService";
import { obterUsuario, salvarUsuario } from "./autenticacaoService";

function converterPerfil(usuario) {
  return {
    id: usuario.id,
    nome_completo: usuario.name,
    cargo: usuario.jobTitle || "",
    organizacao: usuario.organization || "Sem organização vinculada",
    email: usuario.email,
    telefone: usuario.phone || "",
    role: usuario.role,
  };
}

export async function buscarPerfil() {
  const resposta = await requisitarApi("/auth/me");
  return converterPerfil(resposta.data);
}

export async function salvarPerfil(dados) {
  const resposta = await requisitarApi("/auth/me", {
    metodo: "PATCH",
    corpo: {
      name: dados.nome_completo,
      email: dados.email,
      phone: dados.telefone || null,
      jobTitle: dados.cargo.trim() || null,
    },
  });
  const usuario = resposta.data;
  const usuarioAtual = obterUsuario();
  if (usuarioAtual) salvarUsuario({ ...usuarioAtual, ...usuario });
  return converterPerfil(usuario);
}
