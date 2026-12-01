import { supabase, supabaseConfigurado } from "../lib/supabaseClient";
import { validarDecisaoSolicitacao } from "../utils/solicitacaoAcesso";

const TABELA = "solicitacao_acesso";
const CHAVE_LOCAL = "fibra_local_solicitacoes_acesso";
const CHAVE_PERFIL = "fibra_perfil";

function lerLocal() {
  try {
    const bruto = localStorage.getItem(CHAVE_LOCAL);
    return bruto ? JSON.parse(bruto) : [];
  } catch {
    return [];
  }
}

function salvarLocal(lista) {
  localStorage.setItem(CHAVE_LOCAL, JSON.stringify(lista));
}

function formatarErroSupabase(contexto, error) {
  if (!error) return `Erro desconhecido ao ${contexto}.`;

  if (error.code === "23505") {
    return "Já existe uma solicitação de acesso pendente para este e-mail. Aguarde a análise do administrador.";
  }

  if (error.code === "42P01" || error.code === "PGRST205") {
    return `A tabela "${TABELA}" ainda não foi criada no Supabase. Execute o script supabase/schema_solicitacao_acesso.sql no SQL Editor.`;
  }

  return `Não foi possível ${contexto}: ${error.message}`;
}

export function podeAprovarSolicitacoes() {
  const perfilSalvo = sessionStorage.getItem(CHAVE_PERFIL);
  // Enquanto o login de protótipo não grava perfil, libera em desenvolvimento para testes.
  // Assim que o login autenticado gravar o perfil, apenas "admin" poderá aprovar.
  if (!perfilSalvo) return true;
  return perfilSalvo.toLowerCase() === "admin";
}

export async function enviarSolicitacaoAcesso(payload) {
  if (!supabaseConfigurado) {
    const lista = lerLocal();
    const duplicada = lista.some(
      (item) =>
        item.status === "pendente" &&
        String(item.email).toLowerCase() === String(payload.email).toLowerCase()
    );
    if (duplicada) {
      throw new Error(
        "Já existe uma solicitação de acesso pendente para este e-mail. Aguarde a análise do administrador."
      );
    }

    const nova = {
      ...payload,
      id_solicitacao: Date.now(),
      status: "pendente",
      criado_em: new Date().toISOString(),
      avaliado_em: null,
    };
    salvarLocal([nova, ...lista]);
    return nova;
  }

  const { error } = await supabase.from(TABELA).insert(payload);

  if (error) {
    throw new Error(formatarErroSupabase("enviar a solicitação de acesso", error));
  }

  return { ok: true };
}

export async function listarSolicitacoesAcesso() {
  if (!supabaseConfigurado) {
    return lerLocal();
  }

  const { data, error } = await supabase
    .from(TABELA)
    .select(
      "id_solicitacao, nome, email, telefone, cargo, empresa_organizacao, perfil_desejado, justificativa, status, criado_em, avaliado_em"
    )
    .order("criado_em", { ascending: false });

  if (error) {
    throw new Error(formatarErroSupabase("carregar solicitações de acesso", error));
  }

  return data || [];
}

export async function atualizarStatusSolicitacao(idSolicitacao, novoStatus) {
  if (!validarDecisaoSolicitacao(novoStatus)) {
    throw new Error("Decisão inválida. Use 'aprovada' ou 'recusada'.");
  }

  const agora = new Date().toISOString();

  if (!supabaseConfigurado) {
    const lista = lerLocal();
    const atualizada = lista.map((item) =>
      item.id_solicitacao === idSolicitacao
        ? { ...item, status: novoStatus, avaliado_em: agora }
        : item
    );
    salvarLocal(atualizada);
    return atualizada.find((i) => i.id_solicitacao === idSolicitacao) || null;
  }

  const { data, error } = await supabase
    .from(TABELA)
    .update({ status: novoStatus, avaliado_em: agora })
    .eq("id_solicitacao", idSolicitacao)
    .select(
      "id_solicitacao, nome, email, telefone, cargo, empresa_organizacao, perfil_desejado, justificativa, status, criado_em, avaliado_em"
    )
    .single();

  if (error) {
    throw new Error(formatarErroSupabase("atualizar solicitação de acesso", error));
  }

  return data;
}
