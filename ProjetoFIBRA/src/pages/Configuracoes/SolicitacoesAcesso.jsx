import { useEffect, useState } from "react";
import {
  listarSolicitacoesAcesso,
  atualizarStatusSolicitacao,
  podeAprovarSolicitacoes,
} from "../../services/solicitacaoAcessoService";

const ROTULOS_STATUS = {
  pendente: "Pendente",
  aprovada: "Aprovada",
  recusada: "Recusada",
};

const ROTULOS_PERFIL = {
  analista: "Analista",
  gestor: "Gestor",
  empresa: "Empresa",
};

function formatarData(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function SolicitacoesAcesso() {
  const [solicitacoes, setSolicitacoes] = useState([]);
  const [filtro, setFiltro] = useState("pendente");
  const [carregando, setCarregando] = useState(true);
  const [processandoId, setProcessandoId] = useState(null);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");

  const permitido = podeAprovarSolicitacoes();

  useEffect(() => {
    if (!permitido) return;
    let ativo = true;

    listarSolicitacoesAcesso()
      .then((dados) => {
        if (ativo) {
          setSolicitacoes(dados);
          setErro("");
        }
      })
      .catch((e) => {
        if (ativo) setErro(e.message);
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [permitido]);

  if (!permitido) return null;

  async function recarregar() {
    setCarregando(true);
    setErro("");
    setMensagem("");
    try {
      setSolicitacoes(await listarSolicitacoesAcesso());
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }

  async function decidir(idSolicitacao, novoStatus) {
    setProcessandoId(idSolicitacao);
    setErro("");
    setMensagem("");
    try {
      const atualizada = await atualizarStatusSolicitacao(
        idSolicitacao,
        novoStatus
      );
      setSolicitacoes((atual) =>
        atual.map((item) =>
          item.id_solicitacao === idSolicitacao
            ? atualizada || { ...item, status: novoStatus }
            : item
        )
      );
      setMensagem(
        novoStatus === "aprovada"
          ? "Solicitação aprovada com sucesso."
          : "Solicitação recusada."
      );
    } catch (e) {
      setErro(e.message);
    } finally {
      setProcessandoId(null);
    }
  }

  const pendentesCount = solicitacoes.filter(
    (s) => s.status === "pendente"
  ).length;
  const visiveis =
    filtro === "pendente"
      ? solicitacoes.filter((s) => s.status === "pendente")
      : solicitacoes;

  return (
    <div className="alterar-senha-box solicitacoes-box">
      <div className="solicitacoes-topo">
        <div>
          <h3>Solicitações de Acesso</h3>
          <p className="solicitacoes-subtitulo">
            Analise e aprove ou recuse novos pedidos de acesso à plataforma.
          </p>
        </div>

        <div className="solicitacoes-controles">
          <button
            type="button"
            className={`solicitacao-aba ${filtro === "pendente" ? "ativa" : ""}`}
            onClick={() => setFiltro("pendente")}
          >
            Pendentes ({pendentesCount})
          </button>
          <button
            type="button"
            className={`solicitacao-aba ${filtro === "todas" ? "ativa" : ""}`}
            onClick={() => setFiltro("todas")}
          >
            Todas ({solicitacoes.length})
          </button>
          <button
            type="button"
            className="solicitacao-btn-atualizar"
            onClick={recarregar}
            disabled={carregando}
          >
            Atualizar
          </button>
        </div>
      </div>

      {erro && (
        <p className="config-aviso erro" role="alert">
          {erro}
        </p>
      )}
      {mensagem && (
        <p className="config-aviso ok" role="status">
          {mensagem}
        </p>
      )}

      {carregando ? (
        <p className="solicitacoes-vazio">Carregando solicitações...</p>
      ) : visiveis.length === 0 ? (
        <p className="solicitacoes-vazio">
          {filtro === "pendente"
            ? "Nenhuma solicitação pendente no momento."
            : "Nenhuma solicitação de acesso registrada."}
        </p>
      ) : (
        <ul className="solicitacoes-lista">
          {visiveis.map((item) => {
            const ocupada = processandoId === item.id_solicitacao;
            return (
              <li key={item.id_solicitacao} className="solicitacao-item">
                <div className="solicitacao-info">
                  <div className="solicitacao-cabecalho">
                    <strong>{item.nome}</strong>
                    <span className={`solicitacao-selo ${item.status}`}>
                      {ROTULOS_STATUS[item.status] || item.status}
                    </span>
                  </div>

                  <p className="solicitacao-detalhes">
                    {item.email}
                    {item.telefone ? ` · ${item.telefone}` : ""}
                  </p>

                  <p className="solicitacao-detalhes">
                    <strong>Empresa/Sindicato:</strong> {item.empresa_organizacao}
                    {item.cargo ? ` · Cargo: ${item.cargo}` : ""} ·{" "}
                    <strong>Perfil:</strong>{" "}
                    {ROTULOS_PERFIL[item.perfil_desejado] || item.perfil_desejado}
                  </p>

                  {item.justificativa && (
                    <p className="solicitacao-justificativa">
                      “{item.justificativa}”
                    </p>
                  )}

                  <span className="solicitacao-data">
                    Solicitado em {formatarData(item.criado_em)}
                  </span>
                </div>

                {item.status === "pendente" && (
                  <div className="solicitacao-acoes">
                    <button
                      type="button"
                      className="btn-aprovar-solicitacao"
                      disabled={ocupada}
                      onClick={() => decidir(item.id_solicitacao, "aprovada")}
                    >
                      {ocupada ? "Salvando..." : "Aprovar"}
                    </button>
                    <button
                      type="button"
                      className="btn-recusar-solicitacao"
                      disabled={ocupada}
                      onClick={() => decidir(item.id_solicitacao, "recusada")}
                    >
                      Recusar
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
