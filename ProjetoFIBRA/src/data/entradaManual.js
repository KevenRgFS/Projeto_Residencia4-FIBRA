export const TIPOS_ENTRADA_MANUAL = [
  { id: "empresa", rotulo: "Cadastro de nova empresa" },
  { id: "tipo_evento", rotulo: "Cadastro de tipo de evento" },
  { id: "relatorio_evento", rotulo: "Cadastro do relatório de um evento" },
];

export const SETORES_FIBRA = [
  {
    rotulo: "Construção Civil (Sinduscon-DF)",
    valor: "Construção Civil",
    sindicato: "Sinduscon-DF",
  },
  {
    rotulo: "Indústria da Informação (Sinfor-DF)",
    valor: "Industria da Informação",
    sindicato: "Sinfor-DF",
  },
  {
    rotulo: "Artefatos, Cimentos, Concretos e Mármores (Sindarcom-DF)",
    valor: "Artefatos, Cimentos, Concretos e Mármores",
    sindicato: "Sindarcom-DF",
  },
  {
    rotulo: "Madeira e Mobiliário (Sindmam-DF)",
    valor: "Madeira e Mobiliário",
    sindicato: "Sindmam-DF",
  },
  {
    rotulo: "Alimentação de Brasília (Siab-DF)",
    valor: "Alimentação de Brasília",
    sindicato: "Siab-DF",
  },
  {
    rotulo:
      "Beneficiamento, Moagem, Torrefação e Fabricação de Produtos Alimentares de Origem Vegetal (Sindigrãos-DF)",
    valor: "Fabricação de Produtos Alimentares de Origem Vegetal",
    sindicato: "Sindigrãos-DF",
  },
  {
    rotulo: "Vestuário (Sindiveste-DF)",
    valor: "Vestuário",
    sindicato: "Sindiveste-DF",
  },
  {
    rotulo:
      "Fabricação e Reparação/Manutenção de Máquinas, Aparelhos e Equipamentos Industriais e Elétricos (Sideletro-DF)",
    valor: "Fabricação/Reparação de Máquinas Industriais e Elétricas",
    sindicato: "Sideletro-DF",
  },
  {
    rotulo: "Indústrias Gráficas (Sindgaf-DF)",
    valor: "Indústrias Gráficas",
    sindicato: "Sindgaf-DF",
  },
  {
    rotulo: "Metalúrgicas, Mecânicas e de Material Elétrico (Simeb-DF)",
    valor: "Metalúrgicas, Mecânicas e de Material Elétrico",
    sindicato: "Simeb-DF",
  },
];

export const PORTES_EMPRESA = [
  { valor: "mei", rotulo: "Microempreendedor (MEI)", valorBanco: "Microempreendedor" },
  { valor: "micro", rotulo: "Micro", valorBanco: "Microempresa" },
  { valor: "pequena", rotulo: "Pequena", valorBanco: "Pequeno porte" },
  { valor: "media", rotulo: "Média", valorBanco: "Medio porte" },
  { valor: "grande", rotulo: "Grande", valorBanco: "Grande porte" },
];

export const TIPOS_EMPRESA = [
  { valor: "Industria", rotulo: "Indústria" },
  { valor: "Servico", rotulo: "Serviço" },
  { valor: "Comercio", rotulo: "Comércio" },
  { valor: "Startup", rotulo: "Startup" },
  { valor: "Governo", rotulo: "Governo" },
  { valor: "Academia", rotulo: "Academia" },
  { valor: "Outros", rotulo: "Outros" },
];

export const POTENCIAIS_EMPRESA = [
  { valor: "baixo", rotulo: "Baixo" },
  { valor: "medio", rotulo: "Médio" },
  { valor: "alto", rotulo: "Alto" },
];

export const NIVEIS_MATURIDADE = [
  "Iniciante",
  "Intermediário",
  "Avançado",
];

export const ORIGENS_CADASTRO = [
  "Entrada Manual",
  "Planilha FIBRA",
  "Evento",
  "Indicação",
  "Visita técnica",
  "Sindicato",
  "Busca ativa",
  "Portal / Site",
  "Outro",
];

export const STATUS_EMPRESA = [
  { valor: "Ativa", rotulo: "Ativa" },
  { valor: "Inativa", rotulo: "Inativa" },
];

export const PILARES_FIBRA = [
  {
    valor: "DIAGNOSTICO_E_CAPACITACAO",
    rotulo: "I: Diagnóstico e Capacitação",
  },
  {
    valor: "SOLUCAO_E_TRANSFORMACAO",
    rotulo: "II: Solução e Transformação",
  },
  {
    valor: "CONEXAO_E_INTERACAO",
    rotulo: "III: Conexão e Interação",
  },
];

export const CATEGORIAS_EVENTO = [
  "Capacitação",
  "Visita técnica",
  "Programa de aceleração ou pré-aceleração",
  "Encontro de conexão",
  "Encontro mensal de networking e negócios",
  "Missão",
  "Ecossistema de inovação (inovação aberta)",
  "Portal de fornecedores",
];

export const FORMATOS_EVENTO = [
  { valor: "PRESENCIAL", rotulo: "Presencial" },
  { valor: "ONLINE", rotulo: "Online" },
  { valor: "HIBRIDO", rotulo: "Híbrido" },
];

export const PERIODICIDADES_EVENTO = [
  { valor: "PONTUAL", rotulo: "Pontual" },
  { valor: "RECORRENTE", rotulo: "Recorrente" },
];

export const STATUS_TIPO_EVENTO = [
  { valor: "ATIVO", rotulo: "Ativo" },
  { valor: "INATIVO", rotulo: "Inativo" },
];

export const SITUACOES_PARTICIPANTE = [
  { valor: "inscrito", rotulo: "Inscrito" },
  { valor: "presente", rotulo: "Presente" },
  { valor: "ausente", rotulo: "Ausente" },
];

export function criarEstadoInicialEmpresa() {
  return {
    idHubspot: "",
    nomeEmpresa: "",
    razaoSocial: "",
    cnpj: "",
    ehMatriz: "sim",
    cnae: "",
    cnaeDescricao: "",
    setor: "",
    cep: "",
    regiaoAdministrativa: "",
    endereco: "",
    contatoEmpresa: "",
    responsavel: "",
    telefone: "",
    email: "",
    porte: "pequena",
    numFuncionarios: "",
    tipo: "Industria",
    potencial: "medio",
    lideracaFeminina: "nao",
    nivelMaturidade: "",
    dataCadastro: new Date().toISOString().slice(0, 10),
    origemCadastro: "Entrada Manual",
    status: "Ativa",
  };
}

export function criarEstadoInicialTipoEvento() {
  return {
    nome: "",
    pilar: "DIAGNOSTICO_E_CAPACITACAO",
    categoria: "",
    formato: "PRESENCIAL",
    periodicidade: "PONTUAL",
    geraNegocios: "nao",
    status: "ATIVO",
  };
}

export function criarParticipanteVazio() {
  return {
    cnpj: "",
    nome: "",
    cargo: "",
    email: "",
    telefone: "",
    situacao: "inscrito",
  };
}

export function criarEstadoInicialRelatorioEvento() {
  const hoje = new Date().toISOString().slice(0, 10);
  return {
    idEvento: "",
    nomeEdicao: "",
    data: hoje,
    dataFim: hoje,
    horario: "",
    local: "",
    formato: "PRESENCIAL",
    responsavelRegistro: "",
    participantes: [criarParticipanteVazio()],
  };
}
