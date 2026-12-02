import test from "node:test";
import assert from "node:assert/strict";
import {
  SETORES_FIBRA,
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

test("Catálogos: deve conter exatamente os 10 setores oficiais da FIBRA com sindicato", () => {
  assert.equal(SETORES_FIBRA.length, 10);
  const sindicatos = SETORES_FIBRA.map((s) => s.sindicato);
  assert.deepEqual(sindicatos, [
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
  ]);
  assert.equal(PILARES_FIBRA.length, 3);
  assert.equal(CATEGORIAS_EVENTO.length, 8);
});

test("Empresa: deve validar empresa completa e montar payload com sindicato automático", () => {
  const form = {
    nomeEmpresa: "Construtora Cerrado",
    razaoSocial: "Construtora Cerrado Ltda",
    cnpj: CNPJ_VALIDO,
    cnae: "4120-4/00",
    setor: "Construção Civil",
    cep: "70040-010",
    endereco: "SBS Quadra 1 Bloco A",
    regiaoAdministrativa: "Plano Piloto",
    contatoEmpresa: "Maria Silva",
    responsavel: "João Souza",
    telefone: "(61) 99999-1234",
    email: "contato@cerrado.com.br",
    porte: "media",
    numFuncionarios: "85",
    tipo: "Industria",
    nivelMaturidade: "Intermediário",
    dataCadastro: "2026-12-01",
    origemCadastro: "Evento",
    status: "Ativa",
  };

  const validacao = validarEmpresaManual(form);
  assert.equal(validacao.valido, true);
  assert.deepEqual(validacao.erros, []);

  const { empresa, endereco } = montarPayloadEmpresa(form);
  assert.equal(empresa.nome_empresa, "Construtora Cerrado");
  assert.equal(empresa.razao_empresa, "Construtora Cerrado Ltda");
  assert.equal(empresa.cnpj, CNPJ_VALIDO_LIMPO);
  assert.equal(empresa.setor, "Construção Civil");
  assert.equal(empresa.sindicato, "Sinduscon-DF");
  assert.equal(empresa.porte, "Medio porte");
  assert.equal(empresa.num_funcionarios, 85);
  assert.equal(empresa.tipo, "Industria");
  assert.equal(empresa.contato_empresa, "Maria Silva");
  assert.equal(empresa.nivel_maturidade, "Intermediário");
  assert.equal(empresa.origem_cadastro, "Evento");
  assert.equal(empresa.situacao_cadastral, "Ativa");
  assert.equal(endereco.cep, "70040010");
  assert.equal(endereco.logradouro, "SBS Quadra 1 Bloco A");
  assert.equal(endereco.regiao_administrativa, "Plano Piloto");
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

test("Relatório de evento: deve vincular empresa pelo CNPJ, puxar pilar automaticamente e rejeitar CNPJ não cadastrado", () => {
  const empresas = [
    { id_empresa: 42, nome_empresa: "Construtora Cerrado", cnpj: CNPJ_VALIDO_LIMPO },
  ];
  const tiposEvento = [
    {
      id_evento: 7,
      nome: "Visita Técnica Senai",
      pilar: "DIAGNOSTICO_E_CAPACITACAO",
      formato: "presencial",
    },
  ];

  assert.equal(limparDigitos(CNPJ_VALIDO), CNPJ_VALIDO_LIMPO);
  assert.equal(buscarEmpresaPorCnpj(CNPJ_VALIDO, empresas)?.id_empresa, 42);
  assert.equal(buscarEmpresaPorCnpj("99.999.999/0001-99", empresas), null);

  const formValido = {
    idEvento: "7",
    nomeEdicao: "Visita Técnica Senai — 2ª Edição",
    data: "2026-12-10",
    horario: "14:00",
    local: "Sede FIBRA",
    formato: "presencial",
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
  assert.equal(participantes.length, 1);
  assert.equal(participantes[0].id_empresa, 42);
  assert.equal(participantes[0].status, "presente");

  const formCnpjDesconhecido = {
    ...formValido,
    participantes: [
      {
        cnpj: "04.252.011/0001-10",
        nome: "Pessoa Sem Empresa",
        cargo: "Analista",
        email: "a@b.com",
        telefone: "",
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

test("Validação estrita: deve rejeitar CEP incompleto, CNAE incompleto, e-mail inválido e funcionários negativos", () => {
  const res = validarEmpresaManual({
    nomeEmpresa: "Empresa Teste",
    cnpj: CNPJ_VALIDO,
    setor: "Vestuário",
    cep: "7004",
    cnae: "4120",
    email: "email-invalido",
    numFuncionarios: "-5",
  });

  assert.equal(res.valido, false);
  assert.ok(res.erros.some((e) => e.includes("CEP")));
  assert.ok(res.erros.some((e) => e.includes("CNAE")));
  assert.ok(res.erros.some((e) => e.includes("E-mail")));
  assert.ok(res.erros.some((e) => e.includes("funcionários")));
});

test("Cobertura completa: todos os 10 setores e 8 categorias devem gerar payloads válidos", () => {
  for (const setor of SETORES_FIBRA) {
    const { empresa } = montarPayloadEmpresa({
      nomeEmpresa: `Empresa ${setor.sindicato}`,
      cnpj: CNPJ_VALIDO,
      setor: setor.valor,
      porte: "micro",
      tipo: "Industria",
      status: "Ativa",
    });
    assert.equal(empresa.setor, setor.valor);
    assert.equal(empresa.sindicato, setor.sindicato);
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

test("Relatório de evento: deve rejeitar lista vazia de participantes e e-mail inválido de participante", () => {
  const empresas = [
    { id_empresa: 1, nome_empresa: "Empresa A", cnpj: CNPJ_VALIDO_LIMPO },
  ];

  const semParticipantes = validarRelatorioEventoManual(
    {
      idEvento: "1",
      nomeEdicao: "Evento 1",
      data: "2026-12-01",
      responsavelRegistro: "Lucas",
      participantes: [],
    },
    empresas
  );
  assert.equal(semParticipantes.valido, false);
  assert.ok(semParticipantes.erros.some((e) => e.includes("pelo menos um participante")));

  const emailInvalido = validarRelatorioEventoManual(
    {
      idEvento: "1",
      nomeEdicao: "Evento 1",
      data: "2026-12-01",
      horario: "10:00",
      local: "Sede FIBRA",
      responsavelRegistro: "Lucas",
      participantes: [
        {
          cnpj: CNPJ_VALIDO,
          nome: "Pessoa",
          email: "errado@",
          telefone: "(61) 99999-1234",
          situacao: "ausente",
        },
      ],
    },
    empresas
  );
  assert.equal(emailInvalido.valido, false);
  assert.ok(emailInvalido.erros.some((e) => e.includes("Linha 1") && e.includes("e-mail")));
});

test("Obrigatoriedade Empresa: deve bloquear envio com apenas Identificação e aceitar quando os 15 obrigatórios estiverem preenchidos", () => {
  const apenasIdentificacao = validarEmpresaManual({
    nomeEmpresa: "Empresa Parcial",
    razaoSocial: "Empresa Parcial Ltda",
    cnpj: CNPJ_VALIDO,
    setor: "Construção Civil",
  });

  assert.equal(apenasIdentificacao.valido, false);
  assert.ok(apenasIdentificacao.erros.some((e) => e.includes("CEP")));
  assert.ok(apenasIdentificacao.erros.some((e) => e.includes("Região Administrativa")));
  assert.ok(apenasIdentificacao.erros.some((e) => e.includes("Endereço")));
  assert.ok(apenasIdentificacao.erros.some((e) => e.includes("Responsável")));
  assert.ok(apenasIdentificacao.erros.some((e) => e.includes("Telefone")));
  assert.ok(apenasIdentificacao.erros.some((e) => e.includes("E-mail")));
  assert.ok(apenasIdentificacao.erros.some((e) => e.includes("Origem")));

  // Sem os 4 opcionais (cnae, contatoEmpresa, numFuncionarios, nivelMaturidade) deve passar
  const semOpcionais = validarEmpresaManual({
    nomeEmpresa: "Empresa Completa",
    razaoSocial: "Empresa Completa Ltda",
    cnpj: CNPJ_VALIDO,
    cnae: "",
    setor: "Construção Civil",
    cep: "70040-010",
    regiaoAdministrativa: "Plano Piloto",
    endereco: "SBS Quadra 1",
    contatoEmpresa: "",
    responsavel: "João Souza",
    telefone: "(61) 99999-1234",
    email: "contato@empresa.com.br",
    porte: "media",
    numFuncionarios: "",
    tipo: "Industria",
    nivelMaturidade: "",
    dataCadastro: "2026-12-02",
    origemCadastro: "Evento",
    status: "Ativa",
  });
  assert.equal(semOpcionais.valido, true);
  assert.deepEqual(semOpcionais.erros, []);
});

test("Obrigatoriedade Relatório: deve exigir horário, local e e-mail/telefone do participante, deixando cargo opcional", () => {
  const empresas = [
    { id_empresa: 1, nome_empresa: "Empresa A", cnpj: CNPJ_VALIDO_LIMPO },
  ];

  const faltandoCampos = validarRelatorioEventoManual(
    {
      idEvento: "1",
      nomeEdicao: "Evento 1",
      data: "2026-12-02",
      horario: "",
      local: "",
      formato: "PRESENCIAL",
      responsavelRegistro: "Lucas",
      participantes: [
        {
          cnpj: CNPJ_VALIDO,
          nome: "Ana",
          cargo: "",
          email: "",
          telefone: "",
          situacao: "presente",
        },
      ],
    },
    empresas
  );

  assert.equal(faltandoCampos.valido, false);
  assert.ok(faltandoCampos.erros.some((e) => e.includes("Horário")));
  assert.ok(faltandoCampos.erros.some((e) => e.includes("Local")));
  assert.ok(faltandoCampos.erros.some((e) => e.includes("Linha 1") && e.includes("E-mail")));
  assert.ok(faltandoCampos.erros.some((e) => e.includes("Linha 1") && e.includes("Telefone")));

  const semCargo = validarRelatorioEventoManual(
    {
      idEvento: "1",
      nomeEdicao: "Evento 1",
      data: "2026-12-02",
      horario: "14:00",
      local: "Auditório FIBRA",
      formato: "PRESENCIAL",
      responsavelRegistro: "Lucas",
      participantes: [
        {
          cnpj: CNPJ_VALIDO,
          nome: "Ana",
          cargo: "",
          email: "ana@empresa.com.br",
          telefone: "(61) 99999-1234",
          situacao: "presente",
        },
      ],
    },
    empresas
  );
  assert.equal(semCargo.valido, true);
  assert.deepEqual(semCargo.erros, []);
});
