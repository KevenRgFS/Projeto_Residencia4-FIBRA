import * as XLSX from "xlsx";

export function normalizarChave(texto) {
  return String(texto ?? "")
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "_");
}

export function interpretarBooleano(valor) {
  if (typeof valor === "boolean") return valor;
  const texto = String(valor ?? "").trim().toLowerCase();
  return Array.of("sim", "s", "true", "1", "verdadeiro", "yes").includes(texto);
}

// aqui é para detectar o caso 10 onde gera Hash SHA-256 do arquivo para ver se é um reenvio
export async function gerarHashArquivo(arrayBuffer) {
  const hashBuffer = await crypto.subtle.digest("SHA-256", arrayBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

//é quem bloqueia colunas duplicadas (Caso 14) e Lê o XLSX, verifica arquivo vazio, limpa espaços do cabeçalho (Caso 13).

export function lerEstruturaPlanilha(arrayBuffer) {
  const workbook = XLSX.read(arrayBuffer, { type: "array", codepage: 65001 });
  const nomeAba = workbook.SheetNames.at(0);
  const sheet = workbook.Sheets[nomeAba];
  const matriz = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "" });


  if (!matriz || matriz.length < 2) {
    return {
      erroArquivo: "Arquivo vazio ou sem linhas de dados.",
      avisosArquivo: Array.of(),
      colunasVistas: new Map(),
      matriz: Array.of(),
    };
  }

  const cabecalhoBruto = matriz.at(0).map((col) => String(col ?? ""));
  const avisosArquivo = Array.of();
  const colunasVistas = new Map();
  const colunasDuplicadas = Array.of();

  cabecalhoBruto.forEach((colOriginal, idx) => {
    if (!colOriginal.trim()) return;

    if (colOriginal !== colOriginal.trim()) {
      avisosArquivo.push(
        `Caso 13: Cabeçalho "${colOriginal}" tinha espaços extras nas pontas (ignorados automaticamente).`
      );
    }

    const chaveNorm = normalizarChave(colOriginal);
    if (colunasVistas.has(chaveNorm)) {
      colunasDuplicadas.push(colOriginal.trim());
    } else {
      colunasVistas.set(chaveNorm, idx);
    }
  });

  if (colunasDuplicadas.length > 0) {
    return {
      erroArquivo: `Caso 14 (Estrutura quebrada): Coluna(s) duplicada(s) encontrada(s): ${colunasDuplicadas.join(", ")}.`,
      avisosArquivo,
      colunasVistas,
      matriz,
    };
  }

  return {
    erroArquivo: null,
    avisosArquivo,
    colunasVistas,
    matriz,
  };
}

export function normalizarDataPlanilha(valor) {
  const texto = String(valor ?? "").trim();
  if (!texto) return null;

  if (/^\d{5}$/.test(texto)) {
    const dias = Number(texto);
    const dataUtc = new Date(Math.round((dias - 25569) * 86400 * 1000));
    return dataUtc.toISOString().split("T").at(0);
  }

  const matchBr = texto.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (matchBr) {
    return `${matchBr.at(3)}-${matchBr.at(2)}-${matchBr.at(1)}`;
  }

  if (/^\d{4}-\d{2}-\d{2}/.test(texto)) {
    return texto.slice(0, 10);
  }

  return null;
}

