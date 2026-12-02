export const TIPOS_DE_ENVIO = [
  { id: "cadastro_empresas", rotulo: "Cadastro de empresas",
    descricao: "CNPJ, nome, setor, porte e contatos das empresas.", campos: [], importa: true },
  { id: "participacao_evento", rotulo: "Participação em eventos",
    descricao: "Lista de presença, com o CNPJ de cada empresa.", campos: ["evento"], importa: true },
  { id: "tipos_evento", rotulo: "Tipos de evento",
    descricao: "Catálogo de eventos: nome, tipo e pilar.", campos: [], importa: true },
  { id: "relatorio_evento", rotulo: "Relatório de eventos",
    descricao: "Relatório de um período com os eventos realizados.", campos: ["periodo"], importa: true },
  { id: "documento_apoio", rotulo: "Documento de apoio (diagnóstico, ata, visita)",
    descricao: "Guardado como referência, sem importar linhas.", campos: ["empresa", "pilar", "periodo"], importa: false },
];

export const tipoPorId = (id) => TIPOS_DE_ENVIO.find((t) => t.id === id);
