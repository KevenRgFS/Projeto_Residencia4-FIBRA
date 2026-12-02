import {
  PILARES_FIBRA,
  CATEGORIAS_EVENTO,
  FORMATOS_EVENTO,
  PERIODICIDADES_EVENTO,
  STATUS_TIPO_EVENTO,
} from "../../data/entradaManual";

export function FormularioTipoEvento({ valores, onChange, onSubmit, salvando }) {
  function campo(nome) {
    return {
      value: valores[nome] ?? "",
      onChange: (e) => onChange(nome, e.target.value),
      disabled: salvando,
    };
  }

  return (
    <form className="formulario-manual" onSubmit={onSubmit} noValidate>
      <fieldset className="secao-manual">
        <legend>Cadastro de tipo de evento</legend>
        <div className="classificacao-grade">
          <label className="campo-largo">
            Nome do tipo de evento *
            <input
              type="text"
              placeholder="Ex.: Encontro Mensal de Networking Industrial"
              required
              {...campo("nome")}
            />
          </label>

          <label>
            Pilar ao qual pertence *
            <select required {...campo("pilar")}>
              {PILARES_FIBRA.map((pilar) => (
                <option key={pilar.valor} value={pilar.valor}>
                  {pilar.rotulo}
                </option>
              ))}
            </select>
          </label>

          <label>
            Categoria (conforme o desafio) *
            <select required {...campo("categoria")}>
              <option value="">Selecione a categoria</option>
              {CATEGORIAS_EVENTO.map((categoria) => (
                <option key={categoria} value={categoria}>
                  {categoria}
                </option>
              ))}
            </select>
          </label>

          <label>
            Formato *
            <select required {...campo("formato")}>
              {FORMATOS_EVENTO.map((formato) => (
                <option key={formato.valor} value={formato.valor}>
                  {formato.rotulo}
                </option>
              ))}
            </select>
          </label>

          <label>
            Periodicidade *
            <select required {...campo("periodicidade")}>
              {PERIODICIDADES_EVENTO.map((per) => (
                <option key={per.valor} value={per.valor}>
                  {per.rotulo}
                </option>
              ))}
            </select>
          </label>

          <label>
            Gera negócios? *
            <select required {...campo("geraNegocios")}>
              <option value="nao">Não</option>
              <option value="sim">Sim</option>
            </select>
          </label>

          <label>
            Status *
            <select required {...campo("status")}>
              {STATUS_TIPO_EVENTO.map((st) => (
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
          {salvando ? "Salvando tipo de evento..." : "Salvar tipo de evento"}
        </button>
      </div>
    </form>
  );
}
