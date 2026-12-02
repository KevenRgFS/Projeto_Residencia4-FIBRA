import {
  FORMATOS_EVENTO,
  SITUACOES_PARTICIPANTE,
} from "../../data/entradaManual";
import {
  buscarEmpresaPorCnpj,
  formatarRotuloPilar,
  formatarCNPJ,
  formatarTelefone,
  limparDigitos,
} from "../../utils/entradaManual";

export function FormularioRelatorioEvento({
  valores,
  tiposEvento,
  empresas,
  onChangeCampo,
  onChangeParticipante,
  onAdicionarParticipante,
  onRemoverParticipante,
  onSubmit,
  salvando,
}) {
  const tipoSelecionado = (tiposEvento || []).find(
    (t) => String(t.id_evento) === String(valores.idEvento)
  );
  const pilarAutomatico = tipoSelecionado
    ? formatarRotuloPilar(tipoSelecionado.pilar)
    : "Selecione o tipo de evento para preencher automaticamente";

  function campo(nome) {
    return {
      value: valores[nome] ?? "",
      onChange: (e) => onChangeCampo(nome, e.target.value),
      disabled: salvando,
    };
  }

  return (
    <form className="formulario-manual" onSubmit={onSubmit} noValidate>
      <fieldset className="secao-manual">
        <legend>Sobre o evento</legend>
        <div className="classificacao-grade">
          <label>
            Tipo de evento *
            <select required {...campo("idEvento")}>
              <option value="">Selecione o tipo de evento</option>
              {(tiposEvento || []).map((tipo) => (
                <option key={tipo.id_evento} value={tipo.id_evento}>
                  {tipo.nome}
                </option>
              ))}
            </select>
          </label>

          <label>
            Pilar (automático)
            <input
              type="text"
              value={pilarAutomatico}
              readOnly
              className="campo-somente-leitura"
            />
          </label>

          <label className="campo-largo">
            Nome e edição *
            <input
              type="text"
              placeholder="Ex.: Encontro de Conexão Industrial — 4ª Edição"
              required
              {...campo("nomeEdicao")}
            />
          </label>

          <label>
            Data de início *
            <input type="date" required {...campo("data")} />
          </label>

          <label>
            Data de fim (opcional)
            <input type="date" {...campo("dataFim")} />
          </label>

          <label>
            Horário *
            <input type="time" required {...campo("horario")} />
          </label>

          <label>
            Local *
            <input
              type="text"
              placeholder="Ex.: Auditório FIBRA ou link da reunião"
              required
              {...campo("local")}
            />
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

          <label className="campo-largo">
            Responsável pelo registro *
            <input
              type="text"
              placeholder="Nome de quem está registrando o relatório"
              required
              {...campo("responsavelRegistro")}
            />
          </label>
        </div>
      </fieldset>

      <fieldset className="secao-manual">
        <div className="participantes-topo">
          <legend>Participantes (uma linha por pessoa)</legend>
          <button
            type="button"
            className="botao-contorno"
            onClick={onAdicionarParticipante}
            disabled={salvando}
          >
            + Adicionar participante
          </button>
        </div>

        <div className="participantes-lista">
          {valores.participantes.map((part, idx) => {
            const cnpjLimpo = limparDigitos(part.cnpj);
            const empresaEncontrada = buscarEmpresaPorCnpj(part.cnpj, empresas);

            return (
              <div key={idx} className="participante-linha">
                <div className="participante-cabecalho">
                  <strong>Participante #{idx + 1}</strong>
                  {valores.participantes.length > 1 && (
                    <button
                      type="button"
                      className="link-remover"
                      onClick={() => onRemoverParticipante(idx)}
                      disabled={salvando}
                    >
                      Remover
                    </button>
                  )}
                </div>

                <div className="classificacao-grade">
                  <label>
                    CNPJ da empresa *
                    <input
                      type="text"
                      placeholder="00.000.000/0000-00"
                      value={part.cnpj}
                      onChange={(e) =>
                        onChangeParticipante(idx, "cnpj", formatarCNPJ(e.target.value))
                      }
                      disabled={salvando}
                    />
                    {cnpjLimpo.length === 14 && (
                      <span
                        className={`status-cnpj ${
                          empresaEncontrada ? "encontrada" : "nao-encontrada"
                        }`}
                      >
                        {empresaEncontrada
                          ? `Empresa vinculada: ${empresaEncontrada.nome_empresa}`
                          : "CNPJ não encontrado no cadastro de empresas"}
                      </span>
                    )}
                  </label>

                  <label>
                    Nome do participante *
                    <input
                      type="text"
                      placeholder="Nome completo"
                      value={part.nome}
                      onChange={(e) =>
                        onChangeParticipante(idx, "nome", e.target.value)
                      }
                      disabled={salvando}
                    />
                  </label>

                  <label>
                    Cargo (opcional)
                    <input
                      type="text"
                      placeholder="Ex.: Gerente de Operações"
                      value={part.cargo}
                      onChange={(e) =>
                        onChangeParticipante(idx, "cargo", e.target.value)
                      }
                      disabled={salvando}
                    />
                  </label>

                  <label>
                    Situação *
                    <select
                      value={part.situacao}
                      onChange={(e) =>
                        onChangeParticipante(idx, "situacao", e.target.value)
                      }
                      disabled={salvando}
                    >
                      {SITUACOES_PARTICIPANTE.map((sit) => (
                        <option key={sit.valor} value={sit.valor}>
                          {sit.rotulo}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    E-mail *
                    <input
                      type="email"
                      placeholder="participante@empresa.com.br"
                      required
                      value={part.email}
                      onChange={(e) =>
                        onChangeParticipante(idx, "email", e.target.value)
                      }
                      disabled={salvando}
                    />
                  </label>

                  <label>
                    Telefone *
                    <input
                      type="tel"
                      placeholder="(00) 00000-0000"
                      required
                      value={part.telefone}
                      onChange={(e) =>
                        onChangeParticipante(idx, "telefone", formatarTelefone(e.target.value))
                      }
                      disabled={salvando}
                    />
                  </label>
                </div>
              </div>
            );
          })}
        </div>
      </fieldset>

      <div className="acoes-formulario-manual">
        <button type="submit" className="botao-primario" disabled={salvando}>
          {salvando ? "Salvando relatório..." : "Salvar relatório do evento"}
        </button>
      </div>
    </form>
  );
}
