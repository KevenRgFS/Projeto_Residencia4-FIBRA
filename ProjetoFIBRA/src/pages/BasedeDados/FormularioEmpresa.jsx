import {
  SETORES_FIBRA,
  PORTES_EMPRESA,
  TIPOS_EMPRESA,
  POTENCIAIS_EMPRESA,
  NIVEIS_MATURIDADE,
  ORIGENS_CADASTRO,
  STATUS_EMPRESA,
} from "../../data/entradaManual";
import {
  formatarCNPJ,
  formatarCNAE,
  formatarCEP,
  formatarTelefone,
} from "../../utils/entradaManual";

const MASCARAS = {
  cnpj: formatarCNPJ,
  cnae: formatarCNAE,
  cep: formatarCEP,
  telefone: formatarTelefone,
  contatoEmpresa: formatarTelefone,
};

export function FormularioEmpresa({ valores, onChange, onSubmit, salvando }) {
  function campo(nome) {
    const mascara = MASCARAS[nome];
    return {
      value: valores[nome] ?? "",
      onChange: (e) => {
        const valor = mascara ? mascara(e.target.value) : e.target.value;
        onChange(nome, valor);
      },
      disabled: salvando,
    };
  }

  const setorSelecionado = SETORES_FIBRA.find((s) => s.valor === valores.setor);

  return (
    <form className="formulario-manual" onSubmit={onSubmit} noValidate>
      <fieldset className="secao-manual">
        <legend>Identificação</legend>
        <div className="classificacao-grade">
          <label>
            Nome da empresa *
            <input
              type="text"
              placeholder="Ex.: Metalúrgica Cerrado"
              required
              {...campo("nomeEmpresa")}
            />
          </label>

          <label>
            Razão social *
            <input
              type="text"
              placeholder="Ex.: Metalúrgica Cerrado Ltda"
              required
              {...campo("razaoSocial")}
            />
          </label>

          <label>
            CNPJ *
            <input
              type="text"
              placeholder="00.000.000/0000-00"
              required
              {...campo("cnpj")}
            />
          </label>

          <label>
            Matriz ou Filial *
            <select required {...campo("ehMatriz")}>
              <option value="sim">Matriz</option>
              <option value="nao">Filial</option>
            </select>
          </label>

          <label>
            CNAE (opcional)
            <input
              type="text"
              placeholder="0000-0/00"
              {...campo("cnae")}
            />
          </label>

          <label>
            Descrição do CNAE (opcional)
            <input
              type="text"
              placeholder="Ex.: Construção de edifícios"
              {...campo("cnaeDescricao")}
            />
          </label>

          <label>
            ID HubSpot (opcional)
            <input
              type="number"
              min="1"
              placeholder="0"
              {...campo("idHubspot")}
            />
          </label>

          <label>
            Setor da indústria (FIBRA) *
            <select required {...campo("setor")}>
              <option value="">Selecione um dos 10 setores da FIBRA</option>
              {SETORES_FIBRA.map((setor) => (
                <option key={setor.valor} value={setor.valor}>
                  {setor.rotulo}
                </option>
              ))}
            </select>
          </label>

          {setorSelecionado && (
            <div className="campo-largo aviso-automatico">
              Sindicato vinculado automaticamente: <strong>{setorSelecionado.sindicato}</strong>
            </div>
          )}
        </div>
      </fieldset>

      <fieldset className="secao-manual">
        <legend>Localização (opcional)</legend>
        <div className="classificacao-grade">
          <label>
            CEP (opcional)
            <input type="text" placeholder="00000-000" {...campo("cep")} />
          </label>

          <label>
            Região Administrativa (opcional)
            <input
              type="text"
              placeholder="Ex.: Taguatinga, Plano Piloto, SIA..."
              {...campo("regiaoAdministrativa")}
            />
          </label>

          <label className="campo-largo">
            Endereço (opcional)
            <input
              type="text"
              placeholder="Logradouro, número, complemento"
              {...campo("endereco")}
            />
          </label>
        </div>
      </fieldset>

      <fieldset className="secao-manual">
        <legend>Contato</legend>
        <div className="classificacao-grade">
          <label>
            Responsável pela empresa *
            <input
              type="text"
              placeholder="Nome do sócio / diretor"
              required
              {...campo("responsavel")}
            />
          </label>

          <label>
            Telefone *
            <input
              type="tel"
              placeholder="(00) 00000-0000"
              required
              {...campo("telefone")}
            />
          </label>

          <label>
            Contato / WhatsApp (opcional)
            <input
              type="tel"
              placeholder="(00) 00000-0000"
              {...campo("contatoEmpresa")}
            />
          </label>

          <label>
            E-mail *
            <input
              type="email"
              placeholder="contato@empresa.com.br"
              required
              {...campo("email")}
            />
          </label>
        </div>
      </fieldset>

      <fieldset className="secao-manual">
        <legend>Perfil</legend>
        <div className="classificacao-grade">
          <label>
            Porte *
            <select required {...campo("porte")}>
              {PORTES_EMPRESA.map((porte) => (
                <option key={porte.valor} value={porte.valor}>
                  {porte.rotulo}
                </option>
              ))}
            </select>
          </label>

          <label>
            Tipo *
            <select required {...campo("tipo")}>
              {TIPOS_EMPRESA.map((tipo) => (
                <option key={tipo.valor} value={tipo.valor}>
                  {tipo.rotulo}
                </option>
              ))}
            </select>
          </label>

          <label>
            Número de funcionários (opcional)
            <input
              type="number"
              min="0"
              placeholder="0"
              {...campo("numFuncionarios")}
            />
          </label>

          <label>
            Liderança feminina *
            <select required {...campo("lideracaFeminina")}>
              <option value="nao">Não</option>
              <option value="sim">Sim</option>
            </select>
          </label>
        </div>
      </fieldset>

      <fieldset className="secao-manual">
        <legend>Engajamento</legend>
        <div className="classificacao-grade">
          <label>
            Potencial *
            <select required {...campo("potencial")}>
              {POTENCIAIS_EMPRESA.map((pot) => (
                <option key={pot.valor} value={pot.valor}>
                  {pot.rotulo}
                </option>
              ))}
            </select>
          </label>

          <label>
            Nível de maturidade (opcional)
            <select {...campo("nivelMaturidade")}>
              <option value="">Selecione o nível</option>
              {NIVEIS_MATURIDADE.map((nivel) => (
                <option key={nivel} value={nivel}>
                  {nivel}
                </option>
              ))}
            </select>
          </label>

          <label>
            Data do cadastro *
            <input type="date" required {...campo("dataCadastro")} />
          </label>

          <label>
            Origem do cadastro *
            <select required {...campo("origemCadastro")}>
              <option value="">Selecione a origem</option>
              {ORIGENS_CADASTRO.map((origem) => (
                <option key={origem} value={origem}>
                  {origem}
                </option>
              ))}
            </select>
          </label>

          <label>
            Status *
            <select required {...campo("status")}>
              {STATUS_EMPRESA.map((st) => (
                <option key={st.valor} value={st.valor}>
                  {st.rotulo}
                </option>
              ))}
            </select>
          </label>
        </div>
      </fieldset>

      <div className="acoes-formulario-manual">
        <button type="submit" className="botao-primario" disabled={salvando}>
          {salvando ? "Salvando empresa..." : "Salvar nova empresa"}
        </button>
      </div>
    </form>
  );
}
