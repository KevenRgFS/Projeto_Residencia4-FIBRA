import { supabase, supabaseConfigurado } from "../lib/supabaseClient";

const CHAVE_EMPRESAS = "fibra_local_empresas";
const CHAVE_TIPOS_EVENTO = "fibra_local_tipos_evento";
const CHAVE_RELATORIOS = "fibra_local_relatorios";

function lerLocal(chave) {
  try {
    const bruto = localStorage.getItem(chave);
    return bruto ? JSON.parse(bruto) : [];
  } catch {
    return [];
  }
}

function salvarLocal(chave, lista) {
  localStorage.setItem(chave, JSON.stringify(lista));
}

function formatarErroSupabase(contexto, error) {
  if (!error) return `Erro desconhecido ao ${contexto}.`;

  if (error.code === "23505") {
    return `Já existe um registro cadastrado com esses dados (possível CNPJ duplicado) ao ${contexto}.`;
  }

  if (error.code === "42703" || error.code === "PGRST204") {
    return `Falha ao ${contexto}: coluna ausente no Supabase (${error.message}). Execute o script supabase/schema_entrada_manual.sql no SQL Editor do Supabase.`;
  }

  return `Falha ao ${contexto}: ${error.message}`;
}

export async function listarEmpresasComCnpj() {
  if (!supabaseConfigurado) {
    return lerLocal(CHAVE_EMPRESAS);
  }

  const { data, error } = await supabase
    .from("empresa")
    .select("id_empresa, nome_empresa, cnpj")
    .order("nome_empresa", { ascending: true });

  if (error) {
    throw new Error(formatarErroSupabase("carregar empresas", error));
  }

  return data || [];
}

export async function listarTiposEvento() {
  if (!supabaseConfigurado) {
    return lerLocal(CHAVE_TIPOS_EVENTO);
  }

  const { data, error } = await supabase
    .from("evento")
    .select("id_evento, nome, pilar, tipo, categoria, formato, periodicidade, gera_negocios, status")
    .order("nome", { ascending: true });

  if (error) {
    if (error.code === "42703" || error.code === "PGRST204") {
      const { data: basico, error: errBasico } = await supabase
        .from("evento")
        .select("id_evento, nome, pilar, tipo")
        .order("nome", { ascending: true });
      if (errBasico) {
        throw new Error(formatarErroSupabase("carregar tipos de evento", errBasico));
      }
      return basico || [];
    }
    throw new Error(formatarErroSupabase("carregar tipos de evento", error));
  }

  return data || [];
}

export async function cadastrarEmpresaManual({ empresa, endereco }) {
  if (!supabaseConfigurado) {
    const lista = lerLocal(CHAVE_EMPRESAS);
    if (lista.some((e) => e.cnpj === empresa.cnpj)) {
      throw new Error(
        "Já existe uma empresa cadastrada localmente com este CNPJ."
      );
    }
    const nova = {
      ...empresa,
      endereco,
      id_empresa: Date.now(),
    };
    salvarLocal(CHAVE_EMPRESAS, [...lista, nova]);
    return {
      id_empresa: nova.id_empresa,
      nome_empresa: nova.nome_empresa,
      cnpj: nova.cnpj,
    };
  }

  const { data, error } = await supabase
    .from("empresa")
    .insert(empresa)
    .select("id_empresa, nome_empresa, cnpj")
    .single();

  if (error) {
    throw new Error(formatarErroSupabase("cadastrar empresa", error));
  }

  if (endereco) {
    const { error: errEnd } = await supabase.from("endereco").insert({
      ...endereco,
      id_empresa: data.id_empresa,
    });
    if (errEnd) {
      throw new Error(
        formatarErroSupabase("salvar endereço da empresa", errEnd)
      );
    }
  }

  return data;
}

export async function cadastrarTipoEventoManual(payload) {
  if (!supabaseConfigurado) {
    const lista = lerLocal(CHAVE_TIPOS_EVENTO);
    const novo = {
      ...payload,
      id_evento: Date.now(),
    };
    salvarLocal(CHAVE_TIPOS_EVENTO, [...lista, novo]);
    return novo;
  }

  const { data, error } = await supabase
    .from("evento")
    .insert(payload)
    .select("id_evento, nome, pilar, tipo")
    .single();

  if (error) {
    throw new Error(formatarErroSupabase("cadastrar tipo de evento", error));
  }

  return data;
}

export async function cadastrarRelatorioEventoManual(relatorio, participantes) {
  const dadosRelatorio = { ...relatorio };
  delete dadosRelatorio.pilar_automatico;

  if (!supabaseConfigurado) {
    const lista = lerLocal(CHAVE_RELATORIOS);
    const relCriado = {
      ...dadosRelatorio,
      id_relatorio: Date.now(),
      participantes,
    };
    salvarLocal(CHAVE_RELATORIOS, [...lista, relCriado]);
    return {
      relatorio: { id_relatorio: relCriado.id_relatorio, nome: relCriado.nome },
      totalParticipantes: participantes.length,
    };
  }

  const { data: relCriado, error: errRel } = await supabase
    .from("relatorio_evento")
    .insert(dadosRelatorio)
    .select("id_relatorio, nome")
    .single();

  if (errRel) {
    throw new Error(formatarErroSupabase("salvar relatório do evento", errRel));
  }

  const linhasParticipacao = participantes.map((p) => ({
    ...p,
    id_relatorio: relCriado.id_relatorio,
  }));

  if (linhasParticipacao.length > 0) {
    const { error: errPart } = await supabase
      .from("participacao")
      .insert(linhasParticipacao);

    if (errPart) {
      throw new Error(formatarErroSupabase("registrar participantes do evento", errPart));
    }
  }

  return {
    relatorio: relCriado,
    totalParticipantes: linhasParticipacao.length,
  };
}
