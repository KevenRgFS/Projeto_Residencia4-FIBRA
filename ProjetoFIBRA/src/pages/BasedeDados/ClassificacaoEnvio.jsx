import { pilares, tiposDeDado } from "../../data/baseDeDados";
import { TIPOS_DE_ENVIO, tipoPorId } from "../../data/tiposDeEnvio";

export function ClassificacaoEnvio({ empresas, eventos, valores, onChange }) {
  function campo(nome) {
    return {
      value: valores[nome],
      onChange: (e) => onChange(nome, e.target.value),
    };
  }

  const tipo = tipoPorId(valores.tipoEnvio);
  const pede = (nomeCampo) => tipo?.campos?.includes(nomeCampo);

  return (
    <section className="classificacao">
      <h3>Classificação do envio</h3>

      <div className="classificacao-grade">
        <label>
          Tipo de planilha
          <select {...campo("tipoEnvio")}>
            <option value="">Selecione o tipo de planilha</option>
            {TIPOS_DE_ENVIO.map((t) => (
              <option key={t.id} value={t.id}>
                {t.rotulo}
              </option>
            ))}
          </select>
          {tipo?.descricao && <small>{tipo.descricao}</small>}
          {tipo && !tipo.importa && (
            <small className="aviso">
              Este arquivo será apenas guardado como anexo, sem importação automática de dados.
            </small>
          )}
        </label>

        {pede("empresa") && (
          <label>
            Empresa vinculada
            <select {...campo("empresaId")}>
              <option value="">Selecione a empresa</option>
              {empresas.map((empresa) => (
                <option key={empresa.id} value={empresa.id}>
                  {empresa.nome}
                </option>
              ))}
            </select>
          </label>
        )}

        {pede("pilar") && (
          <label>
            Pilar do Hub
            <select {...campo("pilar")}>
              {pilares.map((pilar) => (
                <option key={pilar} value={pilar}>
                  {pilar}
                </option>
              ))}
            </select>
          </label>
        )}

        {pede("evento") && (
          <label>
            Evento
            <select {...campo("eventoId")}>
              <option value="">Selecione o evento</option>
              {eventos?.map((evento) => (
                <option key={evento.id} value={evento.id}>
                  {evento.nome}
                </option>
              ))}
            </select>
          </label>
        )}

        <label>
          Tipo de dado
          <select {...campo("tipoDado")}>
            <option value="">Selecione o tipo</option>
            {tiposDeDado.map((tipo) => (
              <option key={tipo} value={tipo}>
                {tipo}
              </option>
            ))}
          </select>
        </label>

        {pede("periodo") && (
          <label>
            Período de referência
            <input type="text" placeholder="Ex.: 3º trimestre 2026" {...campo("periodo")} />
          </label>
        )}

        <label className="campo-largo">
          Observações
          <input
            type="text"
            placeholder="Contexto adicional que ajuda na interpretação dos dados..."
            {...campo("observacoes")}
          />
        </label>
      </div>
    </section>
  );
}
