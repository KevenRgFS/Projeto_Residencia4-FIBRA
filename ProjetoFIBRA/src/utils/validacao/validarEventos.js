import {
  lerEstruturaPlanilha,
  normalizarChave,
  interpretarBooleano,
  normalizarDataPlanilha,
} from "./basePlanilha";

const TIPOS_EVENTO_OFICIAIS = new Set(
  Array.of(
    "capacitacao",
    "consultoria",
    "evento",
    "missao",
    "workshop",
    "conferencia",
    "evento_maior",
    "lancamento_programa",
    "encerramento_programa",
    "meetup",
    "programa_aceleracao",
    "outro"
  )
);

export function normalizarTipoEvento(tipoBruto) {
  const original = String(tipoBruto ?? "").trim();
  if (!original) return { valor: "evento", aviso: null };

  const norm = normalizarChave(original);
  if (TIPOS_EVENTO_OFICIAIS.has(norm)) return { valor: norm, aviso: null };

  return {
    valor: "outro",
    aviso: `Tipo de evento "${original}" fora da lista oficial; registrado como "outro" para confirmação.`,
  };
}

export function validarPlanilhaTiposEvento(arrayBuffer, pilarPadrao) {
  const { erroArquivo, avisosArquivo, colunasVistas, matriz } =
    lerEstruturaPlanilha(arrayBuffer);

  if (erroArquivo) {
    return {
      statusArquivo: "rejeitado",
      motivoRejeicaoArquivo: erroArquivo,
      linhasOk: Array.of(),
      linhasAviso: Array.of(),
      linhasRejeitadas: Array.of(),
      totalLinhas: Math.max(0, matriz.length - 1),
    };
  }

  if (colunasVistas.has("cnpj")) {
    return {
      statusArquivo: "rejeitado",
      motivoRejeicaoArquivo:
        "Tipo de planilha incompatível: este arquivo contém coluna CNPJ (parece ser de 'Cadastro de empresas' ou 'Participação em eventos').",
      linhasOk: Array.of(),
      linhasAviso: Array.of(),
      linhasRejeitadas: Array.of(),
      totalLinhas: matriz.length - 1,
    };
  }

  if (!colunasVistas.has("nome") && !colunasVistas.has("evento") && !colunasVistas.has("nome_evento")) {
    return {
      statusArquivo: "rejeitado",
      motivoRejeicaoArquivo: "Caso 14: Coluna obrigatória 'nome' (do evento) não encontrada.",
      linhasOk: Array.of(),
      linhasAviso: Array.of(),
      linhasRejeitadas: Array.of(),
      totalLinhas: matriz.length - 1,
    };
  }

  const linhasOk = Array.of();
  const linhasAviso = Array.of();
  const linhasRejeitadas = Array.of();

  for (let r = 1; r < matriz.length; r++) {
    const row = matriz.at(r);
    if (!row || row.every((cell) => String(cell ?? "").trim() === "")) continue;

    const numeroLinha = r + 1;
    const obj = {};
    colunasVistas.forEach((colIdx, chave) => {
      obj[chave] = String(row.at(colIdx) ?? "").trim();
    });

    const nomeEvento = obj.nome || obj.evento || obj.nome_evento || "";
    if (!nomeEvento) {
      linhasRejeitadas.push({
        numeroLinha,
        motivo: "Nome do evento é obrigatório.",
        dados: obj,
        idEmpresaSugerida: null,
      });
      continue;
    }

    const avisosLinha = Array.from(avisosArquivo);
    const { valor: tipoFinal, aviso: avisoTipo } = normalizarTipoEvento(obj.tipo || obj.tipo_evento);
    if (avisoTipo) avisosLinha.push(`Caso 11: ${avisoTipo}`);

    const formatoUpper = String(obj.formato || "").trim().toUpperCase();
    const periodicidadeUpper = String(obj.periodicidade || "").trim().toUpperCase();
    const statusUpper = String(obj.status || "").trim().toUpperCase();

    const registro = {
      numeroLinha,
      evento: {
        nome: nomeEvento,
        tipo: tipoFinal,
        pilar: obj.pilar || pilarPadrao || "CONEXAO_E_INTERACAO",
        formato: Array.of("PRESENCIAL", "ONLINE", "HIBRIDO").includes(formatoUpper) ? formatoUpper : null,
        periodicidade: Array.of("PONTUAL", "RECORRENTE").includes(periodicidadeUpper) ? periodicidadeUpper : null,
        status: Array.of("ATIVO", "INATIVO").includes(statusUpper) ? statusUpper : "ATIVO",
        categoria: obj.categoria || null,
        gera_negocios: interpretarBooleano(obj.gera_negocios),
      },
      avisos: avisosLinha,
      dadosOriginais: obj,
    };

    if (avisosLinha.length > 0) linhasAviso.push(registro);
    else linhasOk.push(registro);
  }

  return {
    statusArquivo: "validado",
    motivoRejeicaoArquivo: null,
    linhasOk,
    linhasAviso,
    linhasRejeitadas,
    totalLinhas: linhasOk.length + linhasAviso.length + linhasRejeitadas.length,
  };
}

export function validarPlanilhaRelatorioEvento(arrayBuffer) {
  const { erroArquivo, avisosArquivo, colunasVistas, matriz } =
    lerEstruturaPlanilha(arrayBuffer);

  if (erroArquivo) {
    return {
      statusArquivo: "rejeitado",
      motivoRejeicaoArquivo: erroArquivo,
      linhasOk: Array.of(),
      linhasAviso: Array.of(),
      linhasRejeitadas: Array.of(),
      totalLinhas: Math.max(0, matriz.length - 1),
    };
  }

  if (colunasVistas.has("cnpj")) {
    return {
      statusArquivo: "rejeitado",
      motivoRejeicaoArquivo:
        "Tipo de planilha incompatível: este arquivo contém coluna CNPJ (parece ser de 'Cadastro de empresas' ou 'Participação em eventos').",
      linhasOk: Array.of(),
      linhasAviso: Array.of(),
      linhasRejeitadas: Array.of(),
      totalLinhas: matriz.length - 1,
    };
  }

  if (!colunasVistas.has("nome") && !colunasVistas.has("evento")) {
    return {
      statusArquivo: "rejeitado",
      motivoRejeicaoArquivo: "Caso 14: Coluna obrigatória 'nome' não encontrada no relatório.",
      linhasOk: Array.of(),
      linhasAviso: Array.of(),
      linhasRejeitadas: Array.of(),
      totalLinhas: matriz.length - 1,
    };
  }

  const linhasOk = Array.of();
  const linhasAviso = Array.of();
  const linhasRejeitadas = Array.of();

  for (let r = 1; r < matriz.length; r++) {
    const row = matriz.at(r);
    if (!row || row.every((cell) => String(cell ?? "").trim() === "")) continue;

    const numeroLinha = r + 1;
    const obj = {};
    colunasVistas.forEach((colIdx, chave) => {
      obj[chave] = String(row.at(colIdx) ?? "").trim();
    });

    const nomeRel = obj.nome || obj.evento || "";
    const dataInicio = normalizarDataPlanilha(obj.data_inicio || obj.data);

    if (!nomeRel || !dataInicio) {
      linhasRejeitadas.push({
        numeroLinha,
        motivo: "Campos obrigatórios faltando ou inválidos: 'nome' e 'data_inicio'.",
        dados: obj,
        idEmpresaSugerida: null,
      });
      continue;
    }

    const avisosLinha = Array.from(avisosArquivo);
    const { valor: catFinal, aviso: avisoCat } = normalizarTipoEvento(obj.categoria);
    if (avisoCat) avisosLinha.push(avisoCat);

    const registro = {
      numeroLinha,
      relatorio: {
        nome: nomeRel,
        categoria: catFinal,
        data_inicio: dataInicio,
        data_fim: normalizarDataPlanilha(obj.data_fim),
        local: obj.local || null,
        edicao: obj.edicao || null,
        horario: obj.horario || null,
        formato: obj.formato || null,
        responsavel_registro: obj.responsavel_registro || obj.responsavel || null,
      },
      avisos: avisosLinha,
      dadosOriginais: obj,
    };

    if (avisosLinha.length > 0) linhasAviso.push(registro);
    else linhasOk.push(registro);
  }

  return {
    statusArquivo: "validado",
    motivoRejeicaoArquivo: null,
    linhasOk,
    linhasAviso,
    linhasRejeitadas,
    totalLinhas: linhasOk.length + linhasAviso.length + linhasRejeitadas.length,
  };
}