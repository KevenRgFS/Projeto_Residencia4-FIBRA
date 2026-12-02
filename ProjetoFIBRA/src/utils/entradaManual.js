import {
  SETORES_FIBRA,
  PORTES_EMPRESA,
  PILARES_FIBRA,
} from "../data/entradaManual.js";

export function validarDigitosCNPJ(cnpjLimpo) {
  if (!cnpjLimpo || cnpjLimpo.length !== 14) return false;
  if (/^(\d)\1{13}$/.test(cnpjLimpo)) return false;

  const calcularDigito = (base, pesos) => {
    const soma = base
      .split("")
      .reduce((acc, num, idx) => acc + Number(num) * pesos[idx], 0);
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
  };

  const pesos1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const pesos2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const base12 = cnpjLimpo.slice(0, 12);
  const dig1 = calcularDigito(base12, pesos1);
  const dig2 = calcularDigito(base12 + dig1, pesos2);

  return cnpjLimpo === `${base12}${dig1}${dig2}`;
}

export function limparDigitos(valor) {
  return String(valor ?? "").replace(/\D/g, "");
}

export function formatarCNPJ(valor) {
  const d = limparDigitos(valor).slice(0, 14);
  if (d.length <= 2) return d;
  if (d.length <= 5) return `${d.slice(0, 2)}.${d.slice(2)}`;
  if (d.length <= 8) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5)}`;
  if (d.length <= 12) {
    return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8)}`;
  }
  return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12)}`;
}

export function formatarCNAE(valor) {
  const d = limparDigitos(valor).slice(0, 7);
  if (d.length <= 4) return d;
  if (d.length <= 5) return `${d.slice(0, 4)}-${d.slice(4)}`;
  return `${d.slice(0, 4)}-${d.slice(4, 5)}/${d.slice(5)}`;
}

export function formatarCEP(valor) {
  const d = limparDigitos(valor).slice(0, 8);
  if (d.length <= 5) return d;
  return `${d.slice(0, 5)}-${d.slice(5)}`;
}

export function formatarTelefone(valor) {
  const d = limparDigitos(valor).slice(0, 11);
  if (d.length === 0) return "";
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) {
    return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  }
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function formatarRotuloPilar(pilarValor) {
  const encontrado = PILARES_FIBRA.find((p) => p.valor === pilarValor);
  return encontrado ? encontrado.rotulo : pilarValor || "—";
}

export function buscarEmpresaPorCnpj(cnpj, empresas) {
  const cnpjLimpo = limparDigitos(cnpj);
  if (cnpjLimpo.length !== 14) return null;
  return (
    (empresas || []).find((emp) => limparDigitos(emp.cnpj) === cnpjLimpo) ||
    null
  );
}

function mapearTipoEventoCodigo(categoria) {
  const norm = String(categoria ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  if (norm.includes("capacitacao")) return "capacitacao";
  if (norm.includes("aceleracao")) return "programa_aceleracao";
  if (norm.includes("missao")) return "missao";
  if (norm.includes("networking") || norm.includes("conexao")) return "meetup";
  return "evento";
}

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validarEmpresaManual(form) {
  const erros = [];
  const nome = String(form?.nomeEmpresa ?? "").trim();
  const razao = String(form?.razaoSocial ?? "").trim();
  const cnpjLimpo = limparDigitos(form?.cnpj);
  const setor = String(form?.setor ?? "").trim();
  const cepLimpo = limparDigitos(form?.cep);
  const regiao = String(form?.regiaoAdministrativa ?? "").trim();
  const endereco = String(form?.endereco ?? "").trim();
  const responsavel = String(form?.responsavel ?? "").trim();
  const telefoneDigitos = limparDigitos(form?.telefone);
  const cnaeLimpo = limparDigitos(form?.cnae);
  const email = String(form?.email ?? "").trim();
  const porte = String(form?.porte ?? "").trim();
  const tipo = String(form?.tipo ?? "").trim();
  const dataCadastro = String(form?.dataCadastro ?? "").trim();
  const origemCadastro = String(form?.origemCadastro ?? "").trim();
  const status = String(form?.status ?? "").trim();

  if (!nome) erros.push("Informe o Nome da empresa.");
  if (!razao) erros.push("Informe a Razão social.");
  if (!cnpjLimpo) {
    erros.push("Informe o CNPJ da empresa.");
  } else if (!validarDigitosCNPJ(cnpjLimpo)) {
    erros.push("O CNPJ informado é inválido.");
  }
  if (!setor) erros.push("Selecione o Setor da indústria.");

  if (!cepLimpo) {
    erros.push("Informe o CEP.");
  } else if (cepLimpo.length !== 8) {
    erros.push("O CEP deve conter 8 dígitos.");
  }
  if (!regiao) erros.push("Informe a Região Administrativa.");
  if (!endereco) erros.push("Informe o Endereço.");

  if (!responsavel) erros.push("Informe o Responsável pela empresa.");
  if (!telefoneDigitos) {
    erros.push("Informe o Telefone da empresa.");
  } else if (telefoneDigitos.length !== 10 && telefoneDigitos.length !== 11) {
    erros.push("O Telefone deve conter 10 ou 11 dígitos (com DDD).");
  }
  if (!email) {
    erros.push("Informe o E-mail da empresa.");
  } else if (!REGEX_EMAIL.test(email)) {
    erros.push("O E-mail da empresa informado é inválido.");
  }

  if (!porte) erros.push("Selecione o Porte da empresa.");
  if (!tipo) erros.push("Selecione o Tipo da empresa.");
  if (!dataCadastro) erros.push("Informe a Data do cadastro.");
  if (!origemCadastro) erros.push("Selecione a Origem do cadastro.");
  if (!status) erros.push("Selecione o Status da empresa.");

  if (cnaeLimpo && cnaeLimpo.length !== 7) {
    erros.push("O CNAE deve conter 7 dígitos (0000-0/00).");
  }

  if (
    form?.numFuncionarios !== "" &&
    form?.numFuncionarios !== undefined &&
    form?.numFuncionarios !== null
  ) {
    const n = Number(form.numFuncionarios);
    if (!Number.isInteger(n) || n < 0) {
      erros.push("O Número de funcionários deve ser um número inteiro igual ou maior que zero.");
    }
  }

  return { valido: erros.length === 0, erros };
}

export function montarPayloadEmpresa(form) {
  const setorEncontrado = SETORES_FIBRA.find(
    (s) => s.valor === form.setor || s.rotulo === form.setor
  );
  const porteEncontrado = PORTES_EMPRESA.find(
    (p) => p.valor === form.porte || p.valorBanco === form.porte
  );

  const nomeEmpresa = String(form.nomeEmpresa ?? "").trim();
  const razaoSocial = String(form.razaoSocial ?? "").trim();
  const cnpjLimpo = limparDigitos(form.cnpj).slice(0, 14);
  const cepLimpo = limparDigitos(form.cep).slice(0, 8);
  const numFunc =
    form.numFuncionarios === "" ||
    form.numFuncionarios === undefined ||
    form.numFuncionarios === null
      ? null
      : Number(form.numFuncionarios);

  const empresa = {
    nome_empresa: nomeEmpresa,
    razao_empresa: razaoSocial || nomeEmpresa,
    cnpj: cnpjLimpo,
    cnae: String(form.cnae ?? "").trim().slice(0, 20) || null,
    setor: setorEncontrado ? setorEncontrado.valor : String(form.setor ?? "").trim(),
    sindicato: setorEncontrado ? setorEncontrado.sindicato : null,
    contato_empresa: String(form.contatoEmpresa ?? "").trim() || null,
    responsavel: String(form.responsavel ?? "").trim().slice(0, 120) || null,
    telefone: String(form.telefone ?? "").trim().slice(0, 20) || null,
    email: String(form.email ?? "").trim().slice(0, 254) || null,
    porte: porteEncontrado ? porteEncontrado.valorBanco : "Pequeno porte",
    num_funcionarios: Number.isFinite(numFunc) ? numFunc : null,
    tipo: form.tipo || "Industria",
    lideraca_feminina: false,
    nivel_maturidade: String(form.nivelMaturidade ?? "").trim() || null,
    data_cadastro: form.dataCadastro || new Date().toISOString().slice(0, 10),
    origem_cadastro: String(form.origemCadastro ?? "").trim() || null,
    situacao_cadastral: form.status || "Ativa",
    potencial: "medio",
  };

  const logradouro = String(form.endereco ?? "").trim() || null;
  const regiaoAdministrativa =
    String(form.regiaoAdministrativa ?? "").trim() || null;

  const endereco =
    cepLimpo || logradouro || regiaoAdministrativa
      ? {
          principal: true,
          cep: cepLimpo || null,
          logradouro,
          regiao_administrativa: regiaoAdministrativa,
        }
      : null;

  return { empresa, endereco };
}

export function validarTipoEventoManual(form) {
  const erros = [];
  if (!String(form?.nome ?? "").trim()) {
    erros.push("Informe o Nome do tipo de evento.");
  }
  if (!String(form?.pilar ?? "").trim()) {
    erros.push("Selecione o Pilar ao qual o evento pertence.");
  }
  if (!String(form?.categoria ?? "").trim()) {
    erros.push("Selecione a Categoria do evento.");
  }
  if (!String(form?.formato ?? "").trim()) {
    erros.push("Selecione o Formato do evento.");
  }
  if (!String(form?.periodicidade ?? "").trim()) {
    erros.push("Selecione a Periodicidade do evento.");
  }
  return { valido: erros.length === 0, erros };
}

export function montarPayloadTipoEvento(form) {
  return {
    nome: String(form.nome ?? "").trim(),
    pilar: form.pilar,
    tipo: mapearTipoEventoCodigo(form.categoria),
    categoria: form.categoria,
    formato: String(form.formato || "PRESENCIAL").toUpperCase(),
    periodicidade: String(form.periodicidade || "PONTUAL").toUpperCase(),
    gera_negocios: form.geraNegocios === true || form.geraNegocios === "sim",
    status: String(form.status || "ATIVO").toUpperCase(),
  };
}

export function validarRelatorioEventoManual(form, empresas) {
  const erros = [];

  if (!String(form?.idEvento ?? "").trim()) {
    erros.push("Selecione o Tipo de evento.");
  }
  if (!String(form?.nomeEdicao ?? "").trim()) {
    erros.push("Informe o Nome e edição do evento.");
  }
  if (!String(form?.data ?? "").trim()) {
    erros.push("Informe a Data do evento.");
  }
  if (!String(form?.horario ?? "").trim()) {
    erros.push("Informe o Horário do evento.");
  }
  if (!String(form?.local ?? "").trim()) {
    erros.push("Informe o Local do evento.");
  }
  if (!String(form?.formato ?? "").trim()) {
    erros.push("Selecione o Formato do evento.");
  }
  if (!String(form?.responsavelRegistro ?? "").trim()) {
    erros.push("Informe o Responsável pelo registro.");
  }

  const participantes = Array.isArray(form?.participantes)
    ? form.participantes
    : [];

  if (participantes.length === 0) {
    erros.push("Adicione pelo menos um participante ao relatório.");
  }

  participantes.forEach((p, idx) => {
    const linha = idx + 1;
    const cnpjLimpo = limparDigitos(p?.cnpj);
    if (!cnpjLimpo) {
      erros.push(`Linha ${linha}: informe o CNPJ da empresa do participante.`);
    } else if (!validarDigitosCNPJ(cnpjLimpo)) {
      erros.push(`Linha ${linha}: CNPJ inválido.`);
    } else if (!buscarEmpresaPorCnpj(cnpjLimpo, empresas)) {
      erros.push(
        `Linha ${linha}: empresa não encontrada para o CNPJ informado. Cadastre a empresa primeiro.`
      );
    }

    if (!String(p?.nome ?? "").trim()) {
      erros.push(`Linha ${linha}: informe o Nome do participante.`);
    }

    const emailPart = String(p?.email ?? "").trim();
    if (!emailPart) {
      erros.push(`Linha ${linha}: informe o E-mail do participante.`);
    } else if (!REGEX_EMAIL.test(emailPart)) {
      erros.push(`Linha ${linha}: e-mail do participante inválido.`);
    }

    const telPart = limparDigitos(p?.telefone);
    if (!telPart) {
      erros.push(`Linha ${linha}: informe o Telefone do participante.`);
    } else if (telPart.length !== 10 && telPart.length !== 11) {
      erros.push(`Linha ${linha}: telefone do participante deve ter 10 ou 11 dígitos.`);
    }
  });

  return { valido: erros.length === 0, erros };
}

export function montarPayloadRelatorioEvento(form, tiposEvento, empresas) {
  const idEventoNum = Number(form.idEvento);
  const tipoSelecionado = (tiposEvento || []).find(
    (t) => Number(t.id_evento) === idEventoNum
  );

  const relatorio = {
    id_evento: Number.isFinite(idEventoNum) ? idEventoNum : null,
    nome: String(form.nomeEdicao ?? "").trim(),
    categoria:
      tipoSelecionado?.tipo ||
      mapearTipoEventoCodigo(tipoSelecionado?.categoria) ||
      "evento",
    edicao: String(form.nomeEdicao ?? "").trim(),
    data_inicio: form.data,
    data_fim: form.data,
    horario: String(form.horario ?? "").trim() || null,
    local: String(form.local ?? "").trim() || null,
    formato: String(form.formato || tipoSelecionado?.formato || "PRESENCIAL").toUpperCase(),
    responsavel_registro: String(form.responsavelRegistro ?? "").trim() || null,
    pilar_automatico: tipoSelecionado?.pilar || null,
  };

  const participantes = (form.participantes || []).map((p) => {
    const emp = buscarEmpresaPorCnpj(p.cnpj, empresas);
    return {
      id_empresa: emp ? emp.id_empresa : null,
      id_evento: Number.isFinite(idEventoNum) ? idEventoNum : null,
      data: form.data,
      nome_participante: String(p.nome ?? "").trim(),
      cargo: String(p.cargo ?? "").trim() || null,
      email: String(p.email ?? "").trim() || null,
      telefone: String(p.telefone ?? "").trim() || null,
      status: p.situacao || "inscrito",
    };
  });

  return { relatorio, participantes };
}
