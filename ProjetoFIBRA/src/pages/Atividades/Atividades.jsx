import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { carregarTodasAtividades } from "../../services/painelService";
import { listarNotificacoes } from "../../services/notificacaoService";
import "../PainelGeral/PainelGeral.css";
import "./Atividades.css";

const ITENS_POR_PAGINA = 20;

const FILTROS_TIPO = [
    { valor: "todos", rotulo: "Todas" },
    { valor: "sistema", rotulo: "Sistema / Auditoria" },
    { valor: "participacao", rotulo: "Participações" },
    { valor: "interacao", rotulo: "Interações CRM" },
    { valor: "envio", rotulo: "Envios de Dados" },
];

function formatarDataHora(isoDate) {
    if (!isoDate) return "";
    const data = new Date(isoDate);
    if (Number.isNaN(data.getTime())) return isoDate;
    return data.toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

export function Atividades() {
    const [atividades, setAtividades] = useState([]);
    const [filtroTipo, setFiltroTipo] = useState("todos");
    const [paginaAtual, setPaginaAtual] = useState(1);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState(null);

    useEffect(() => {
        let ativo = true;

        Promise.allSettled([
            carregarTodasAtividades(),
            listarNotificacoes(100),
        ])
            .then(([resAtividades, resNotificacoes]) => {
                if (!ativo) return;

                const listaPainel =
                    resAtividades.status === "fulfilled" ? resAtividades.value : [];

                const listaSistema =
                    resNotificacoes.status === "fulfilled"
                        ? resNotificacoes.value.map((n) => ({
                              id: `notif-${n.id}`,
                              tipo: "sistema",
                              empresa: n.titulo,
                              descricao: n.descricao,
                              quando: formatarDataHora(n.createdAt),
                              timestamp: n.createdAt ? new Date(n.createdAt).getTime() : 0,
                          }))
                        : [];

                if (
                    resAtividades.status === "rejected" &&
                    resNotificacoes.status === "rejected"
                ) {
                    setErro("Não foi possível carregar o histórico de atividades.");
                    return;
                }

                const combinadas = [...listaSistema, ...listaPainel].sort(
                    (a, b) => (b.timestamp || 0) - (a.timestamp || 0)
                );

                setAtividades(combinadas);
                setErro(null);
            })
            .finally(() => {
                if (ativo) setCarregando(false);
            });

        return () => {
            ativo = false;
        };
    }, []);

    const atividadesFiltradas =
        filtroTipo === "todos"
            ? atividades
            : atividades.filter((item) => item.tipo === filtroTipo);

    const totalPaginas = Math.max(
        1,
        Math.ceil(atividadesFiltradas.length / ITENS_POR_PAGINA)
    );
    const paginaSegura = Math.min(paginaAtual, totalPaginas);
    const inicio = (paginaSegura - 1) * ITENS_POR_PAGINA;
    const fim = Math.min(inicio + ITENS_POR_PAGINA, atividadesFiltradas.length);
    const atividadesPaginadas = atividadesFiltradas.slice(inicio, fim);

    function selecionarFiltro(novoTipo) {
        setFiltroTipo(novoTipo);
        setPaginaAtual(1);
    }

    return (
        <section className="painel atividades-pagina">
            <div className="card">
                <div className="atividades-topo">
                    <div className="atividades-titulo-grupo">
                        <h2>Todas as atividades</h2>
                        <Link to="/painel" className="link-azul">
                            Voltar ao Painel
                        </Link>
                    </div>

                    <div className="atividades-filtros">
                        {FILTROS_TIPO.map((f) => (
                            <button
                                key={f.valor}
                                type="button"
                                className={`btn-filtro ${filtroTipo === f.valor ? "ativo" : ""}`}
                                onClick={() => selecionarFiltro(f.valor)}
                            >
                                {f.rotulo}
                            </button>
                        ))}
                    </div>
                </div>

                {carregando ? (
                    <p className="atividades-vazio">Carregando atividades...</p>
                ) : erro ? (
                    <p className="atividades-erro">{erro}</p>
                ) : atividadesPaginadas.length === 0 ? (
                    <p className="atividades-vazio">Nenhuma atividade encontrada.</p>
                ) : (
                    <ul className="linha-tempo">
                        {atividadesPaginadas.map((item) => (
                            <li key={item.id}>
                                <strong>{item.empresa}</strong>
                                <p>{item.descricao}</p>
                                <small>{item.quando}</small>
                            </li>
                        ))}
                    </ul>
                )}

                {!carregando && !erro && atividadesFiltradas.length > 0 && (
                    <div className="atividades-rodape">
                        <span>
                            Exibindo <strong>{inicio + 1}–{fim}</strong> de{" "}
                            <strong>{atividadesFiltradas.length}</strong> atividades
                        </span>

                        <div className="atividades-paginacao">
                            <button
                                type="button"
                                className="btn-paginacao"
                                disabled={paginaSegura === 1}
                                onClick={() => setPaginaAtual(paginaSegura - 1)}
                            >
                                Anterior
                            </button>

                            <button
                                type="button"
                                className="btn-paginacao"
                                disabled={paginaSegura === totalPaginas}
                                onClick={() => setPaginaAtual(paginaSegura + 1)}
                            >
                                Próxima
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}