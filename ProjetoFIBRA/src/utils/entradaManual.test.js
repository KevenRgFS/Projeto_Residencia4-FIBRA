import test from "node:test";
import assert from "node:assert/strict";
import {
  SETORES_FIBRA,
  PORTES_EMPRESA,
  TIPOS_EMPRESA,
  NIVEIS_MATURIDADE,
  PILARES_FIBRA,
  CATEGORIAS_EVENTO,
} from "../data/entradaManual.js";
import {
  limparDigitos,
  formatarCNPJ,
  formatarCNAE,
  formatarCEP,
  formatarTelefone,
  buscarEmpresaPorCnpj,
  validarEmpresaManual,
  montarPayloadEmpresa,
  validarTipoEventoManual,
  montarPayloadTipoEvento,
  validarRelatorioEventoManual,
  montarPayloadRelatorioEvento,
} from "./entradaManual.js";

const CNPJ_VALIDO = "11.222.333/0001-81";
const CNPJ_VALIDO_LIMPO = "11222333000181";

test("Catálogos: deve conter os 10 setores da FIBRA e opções alinhadas à planilha", () => {
  assert.equal(SETORES_FIBRA.length, 10);
  assert.deepEqual(
    SETORES_FIBRA.map((s) => s.sindicato),
    [
      "Sinduscon-DF",
      "Sinfor-DF",
      "Sindarcom-DF",
      "Sindmam-DF",
      "Siab-DF",
      "Sindigrãos-DF",
      "Sindiveste-DF",
      "Sideletro-DF",
      "Sindgaf-DF",
      "Simeb-DF",
    ]
  );
  assert.equal(PORTES_EMPRESA.length, 5);
  assert.equal(TIPOS_EMPRESA.length, 7);
  assert.deepEqual(NIVEIS_MATURIDADE, ["Iniciante", "Intermediário", "Avançado"]);
  assert.equal(PILARES_FIBRA.length, 3);
  assert.equal(CATEGORIAS_EVENTO.length, 8);
});

test("Empresa: deve validar empresa completa no padrão da planilha e montar payload exato", () => {
  const form = {
    idHubspot: "2001",
    nomeEmpresa: "Construtora Cerrado",
    razaoSocial: "Construtora Cerrado Ltda",
    cnpj: CNPJ_VALIDO,
    ehMatriz: "nao",
    cnae: "4120-4/00",
    cnaeDescricao: "Construção de edifícios",
    setor: "Construção Civil",
    cep: "70040-010",
    regiaoAdministrativa: "Plano Piloto",
    endereco: "SBS Quadra 1",
    contatoEmpresa: "(61) 99111-0001",
    responsavel: "João Souza",
    telefone: "(61) 3211-0001",
    email: "contato@cerrado.com.br",
    porte: "media",
    numFuncionarios: "85",
    tipo: "Industria",
    potencial: "alto",
    lideracaFeminina: "sim",
    nivelMaturidade: "Avançado",
    dataCadastro: "2026-12-02",
    origemCadastro: "Planilha FIBRA",
    status: "Ativa",
  };

  const validacao = validarEmpresaManual(form);
  assert.equal(validacao.valido, true);
  assert.deepEqual(validacao.erros, []);

  const { empresa, endereco } = montarPayloadEmpresa(form);
  assert.equal(endereco.principal, true);
  assert.equal(endereco.cep, "70040010");
  assert.equal(endereco.logradouro, "SBS Quadra 1");
  assert.equal(endereco.regiao_administrativa, "Plano Piloto");
  assert.equal(empresa.id_hubspot, 2001);
  assert.equal(empresa.nome_empresa, "Construtora Cerrado");
  assert.equal(empresa.razao_empresa, "Construtora Cerrado Ltda");
  assert.equal(empresa.cnpj, CNPJ_VALIDO_LIMPO);
  assert.equal(empresa.eh_matriz, false);
  assert.equal(empresa.cnae, "4120-4/00");
  assert.equal(empresa.cnae_descricao, "Construção de edifícios");
  assert.equal(empresa.setor, "Construção Civil");
  assert.equal(empresa.sindicato, "Sinduscon-DF");
  assert.equal(empresa.porte, "Medio porte");
  assert.equal(empresa.num_funcionarios, 85);
  assert.equal(empresa.tipo, "Industria");
  assert.equal(empresa.potencial, "alto");
  assert.equal(empresa.lideraca_feminina, true);
  assert.equal(empresa.contato_empresa, "61991110001");
  assert.equal(empresa.telefone, "6132110001");
  assert.equal(empresa.nivel_maturidade, "Avançado");
  assert.equal(empresa.origem_cadastro, "Planilha FIBRA");
  assert.equal(empresa.situacao_cadastral, "Ativa");
});

test("Empresa: deve rejeitar CNPJ inválido e campos obrigatórios vazios", () => {
  const validacao = validarEmpresaManual({
    nomeEmpresa: "",
    cnpj: "11.111.111/1111-11",
    setor: "",
  });

  assert.equal(validacao.valido, false);
  assert.ok(validacao.erros.some((e) => e.includes("Nome da empresa")));
  assert.ok(validacao.erros.some((e) => e.includes("CNPJ")));
  assert.ok(validacao.erros.some((e) => e.includes("Setor")));
});

test("Tipo de evento: deve validar e montar payload com pilar, categoria e gera_negocios booleano", () => {
  const form = {
    nome: "Rodada de Negócios da Indústria",
    pilar: "CONEXAO_E_INTERACAO",
    categoria: "Encontro mensal de networking e negócios",
    formato: "HIBRIDO",
    periodicidade: "RECORRENTE",
    geraNegocios: "sim",
    status: "ATIVO",
  };

  const validacao = validarTipoEventoManual(form);
  assert.equal(validacao.valido, true);

  const payload = montarPayloadTipoEvento(form);
  assert.equal(payload.nome, "Rodada de Negócios da Indústria");
  assert.equal(payload.pilar, "CONEXAO_E_INTERACAO");
  assert.equal(payload.categoria, "Encontro mensal de networking e negócios");
  assert.equal(payload.formato, "HIBRIDO");
  assert.equal(payload.periodicidade, "RECORRENTE");
  assert.equal(payload.gera_negocios, true);
  assert.equal(payload.status, "ATIVO");
});

test("Relatório de evento: deve vincular empresa pelo CNPJ, puxar pilar automaticamente e validar dataFim", () => {
  const empresas = [
    { id_empresa: 42, nome_empresa: "Construtora Cerrado", cnpj: CNPJ_VALIDO_LIMPO },
  ];
  const tiposEvento = [
    {
      id_evento: 7,
      nome: "Visita Técnica Senai",
      pilar: "DIAGNOSTICO_E_CAPACITACAO",
      formato: "PRESENCIAL",
      tipo: "evento",
    },
  ];

  assert.equal(limparDigitos(CNPJ_VALIDO), CNPJ_VALIDO_LIMPO);
  assert.equal(buscarEmpresaPorCnpj(CNPJ_VALIDO, empresas)?.id_empresa, 42);
  assert.equal(buscarEmpresaPorCnpj("99.999.999/0001-99", empresas), null);

  const formValido = {
    idEvento: "7",
    nomeEdicao: "Visita Técnica Senai — 2ª Edição",
    data: "2026-12-10",
    dataFim: "2026-12-11",
    horario: "14:00",
    local: "Sede FIBRA",
    formato: "PRESENCIAL",
    responsavelRegistro: "Ana Paula",
    participantes: [
      {
        cnpj: CNPJ_VALIDO,
        nome: "Carlos Mendes",
        cargo: "Diretor Industrial",
        email: "carlos@cerrado.com.br",
        telefone: "(61) 98888-0000",
        situacao: "presente",
      },
    ],
  };

  const validacaoOk = validarRelatorioEventoManual(formValido, empresas);
  assert.equal(validacaoOk.valido, true);

  const { relatorio, participantes } = montarPayloadRelatorioEvento(
    formValido,
    tiposEvento,
    empresas
  );
  assert.equal(relatorio.id_evento, 7);
  assert.equal(relatorio.nome, "Visita Técnica Senai — 2ª Edição");
  assert.equal(relatorio.pilar_automatico, "DIAGNOSTICO_E_CAPACITACAO");
  assert.equal(relatorio.data_inicio, "2026-12-10");
  assert.equal(relatorio.data_fim, "2026-12-11");
  assert.equal(participantes.length, 1);
  assert.equal(participantes[0].id_empresa, 42);
  assert.equal(participantes[0].status, "presente");

  const dataFimAnterior = validarRelatorioEventoManual(
    { ...formValido, dataFim: "2026-12-09" },
    empresas
  );
  assert.equal(dataFimAnterior.valido, false);
  assert.ok(dataFimAnterior.erros.some((e) => e.includes("Data de fim")));

  const formCnpjDesconhecido = {
    ...formValido,
    participantes: [
      {
        cnpj: "04.252.011/0001-10",
        nome: "Pessoa Sem Empresa",
        cargo: "Analista",
        email: "a@b.com",
        telefone: "(61) 99999-0000",
        situacao: "ausente",
      },
    ],
  };
  const validacaoErro = validarRelatorioEventoManual(formCnpjDesconhecido, empresas);
  assert.equal(validacaoErro.valido, false);
  assert.ok(validacaoErro.erros.some((e) => e.includes("Linha 1") && e.includes("não encontrada")));
});

test("Máscaras: deve formatar CNPJ, CNAE, CEP e Telefone automaticamente durante a digitação", () => {
  assert.equal(formatarCNPJ("11222333000181"), "11.222.333/0001-81");
  assert.equal(formatarCNPJ("11a222b333!"), "11.222.333");
  assert.equal(formatarCNAE("4120400"), "4120-4/00");
  assert.equal(formatarCEP("70040010"), "70040-010");
  assert.equal(formatarTelefone("61999991234"), "(61) 99999-1234");
  assert.equal(formatarTelefone("6133334444"), "(61) 3333-4444");
});

test("Validação estrita: deve rejeitar CNAE incompleto, e-mail inválido, ID HubSpot inválido e funcionários negativos", () => {
  const res = validarEmpresaManual({
    nomeEmpresa: "Empresa Teste",
    razaoSocial: "Empresa Teste Ltda",
    cnpj: CNPJ_VALIDO,
    setor: "Vestuário",
    cnae: "4120",
    idHubspot: "-10",
    email: "email-invalido",
    numFuncionarios: "-5",
  });

  assert.equal(res.valido, false);
  assert.ok(res.erros.some((e) => e.includes("CNAE")));
  assert.ok(res.erros.some((e) => e.includes("HubSpot")));
  assert.ok(res.erros.some((e) => e.includes("E-mail")));
  assert.ok(res.erros.some((e) => e.includes("funcionários")));
});

test("Cobertura completa: todos os 10 setores e 8 categorias devem gerar payloads válidos", () => {
  for (const setor of SETORES_FIBRA) {
    const { empresa } = montarPayloadEmpresa({
      nomeEmpresa: `Empresa ${setor.sindicato}`,
      cnpj: CNPJ_VALIDO,
      setor: setor.valor,
      porte: "mei",
      tipo: "Servico",
      potencial: "medio",
      lideracaFeminina: "nao",
      status: "Ativa",
    });
    assert.equal(empresa.setor, setor.valor);
    assert.equal(empresa.sindicato, setor.sindicato);
    assert.equal(empresa.porte, "Microempreendedor");
    assert.equal(empresa.tipo, "Servico");
    assert.equal(empresa.lideraca_feminina, false);
  }

  const tiposValidos = new Set([
    "capacitacao",
    "evento",
    "meetup",
    "missao",
    "programa_aceleracao",
  ]);
  for (const categoria of CATEGORIAS_EVENTO) {
    const payload = montarPayloadTipoEvento({
      nome: `Teste ${categoria}`,
      pilar: "DIAGNOSTICO_E_CAPACITACAO",
      categoria,
      formato: "PRESENCIAL",
      periodicidade: "PONTUAL",
      geraNegocios: "nao",
      status: "ATIVO",
    });
    assert.ok(tiposValidos.has(payload.tipo), `tipo inesperado para ${categoria}: ${payload.tipo}`);
  }
});

test("Obrigatoriedade Empresa (padrão planilha): bloqueia preenchimento parcial e aceita sem os opcionais", () => {
  const apenasIdentificacao = validarEmpresaManual({
    nomeEmpresa: "Empresa Parcial",
    razaoSocial: "Empresa Parcial Ltda",
    cnpj: CNPJ_VALIDO,
    setor: "Construção Civil",
  });

  assert.equal(apenasIdentificacao.valido, false);
  assert.ok(apenasIdentificacao.erros.some((e) => e.includes("Responsável")));
  assert.ok(apenasIdentificacao.erros.some((e) => e.includes("Telefone")));
  assert.ok(apenasIdentificacao.erros.some((e) => e.includes("E-mail")));
  assert.ok(apenasIdentificacao.erros.some((e) => e.includes("Potencial")));
  assert.ok(apenasIdentificacao.erros.some((e) => e.includes("Origem")));

  const semOpcionais = validarEmpresaManual({
    idHubspot: "",
    nomeEmpresa: "Empresa Completa",
    razaoSocial: "Empresa Completa Ltda",
    cnpj: CNPJ_VALIDO,
    ehMatriz: "sim",
    cnae: "",
    cnaeDescricao: "",
    setor: "Construção Civil",
    contatoEmpresa: "",
    responsavel: "João Souza",
    telefone: "(61) 99999-1234",
    email: "contato@empresa.com.br",
    porte: "media",
    numFuncionarios: "",
    tipo: "Industria",
    potencial: "alto",
    lideracaFeminina: "sim",
    nivelMaturidade: "",
    dataCadastro: "2026-12-02",
    origemCadastro: "Entrada Manual",
    status: "Ativa",
  });
  assert.equal(semOpcionais.valido, true);
  assert.deepEqual(semOpcionais.erros, []);
});

test("Prova exaustiva: remover qualquer campo obrigatório individualmente deve bloquear o envio nos 3 formulários", () => {
  const empBase = {
    idHubspot: "",
    nomeEmpresa: "Empresa A",
    razaoSocial: "Empresa A Ltda",
    cnpj: CNPJ_VALIDO,
    ehMatriz: "sim",
    cnae: "",
    cnaeDescricao: "",
    setor: "Construção Civil",
    cep: "",
    regiaoAdministrativa: "",
    endereco: "",
    contatoEmpresa: "",
    responsavel: "João",
    telefone: "(61) 99999-1234",
    email: "a@b.com",
    porte: "media",
    numFuncionarios: "",
    tipo: "Industria",
    potencial: "alto",
    lideracaFeminina: "sim",
    nivelMaturidade: "",
    dataCadastro: "2026-12-02",
    origemCadastro: "Entrada Manual",
    status: "Ativa",
  };
  assert.equal(validarEmpresaManual(empBase).valido, true);

  for (const campo of [
    "nomeEmpresa",
    "razaoSocial",
    "cnpj",
    "setor",
    "responsavel",
    "telefone",
    "email",
    "porte",
    "tipo",
    "potencial",
    "dataCadastro",
    "origemCadastro",
    "status",
  ]) {
    const res = validarEmpresaManual({ ...empBase, [campo]: "" });
    assert.equal(res.valido, false, `Empresa devia bloquear sem ${campo}`);
  }

  const evBase = {
    nome: "Evento",
    pilar: "CONEXAO_E_INTERACAO",
    categoria: "Capacitação",
    formato: "PRESENCIAL",
    periodicidade: "PONTUAL",
    geraNegocios: "sim",
    status: "ATIVO",
  };
  assert.equal(validarTipoEventoManual(evBase).valido, true);
  for (const campo of ["nome", "pilar", "categoria", "formato", "periodicidade"]) {
    assert.equal(
      validarTipoEventoManual({ ...evBase, [campo]: "" }).valido,
      false,
      `TipoEvento devia bloquear sem ${campo}`
    );
  }

  const empresas = [{ id_empresa: 1, nome_empresa: "Empresa A", cnpj: CNPJ_VALIDO_LIMPO }];
  const relBase = {
    idEvento: "1",
    nomeEdicao: "Edição 1",
    data: "2026-12-02",
    dataFim: "",
    horario: "10:00",
    local: "FIBRA",
    formato: "PRESENCIAL",
    responsavelRegistro: "Lucas",
    participantes: [
      {
        cnpj: CNPJ_VALIDO,
        nome: "Maria",
        cargo: "",
        email: "m@b.com",
        telefone: "(61) 99999-1234",
        situacao: "presente",
      },
    ],
  };
  assert.equal(validarRelatorioEventoManual(relBase, empresas).valido, true);

  for (const campo of [
    "idEvento",
    "nomeEdicao",
    "data",
    "horario",
    "local",
    "formato",
    "responsavelRegistro",
  ]) {
    assert.equal(
      validarRelatorioEventoManual({ ...relBase, [campo]: "" }, empresas).valido,
      false,
      `Relatório devia bloquear sem ${campo}`
    );
  }

  for (const campo of ["cnpj", "nome", "email", "telefone"]) {
    const p = { ...relBase.participantes[0], [campo]: "" };
    assert.equal(
      validarRelatorioEventoManual({ ...relBase, participantes: [p] }, empresas).valido,
      false,
      `Participante devia bloquear sem ${campo}`
    );
  }
});
