import { useState, useRef, useEffect, useCallback } from "react";
import { Search, Settings2, BellRing, CheckCheck, CircleAlert, FileSpreadsheet, UserPlus } from "lucide-react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { listarNotificacoes, obterIdsLidos, salvarIdsLidos } from "../services/notificacaoService";
import { obterUsuario } from "../services/autenticacaoService";
import { ROTULOS_PERFIL } from "../utils/perfis";

const TITULOS = {
    "/painel": "Painel Geral",
    "/empresas": "Diretório de Empresas",
    "/base-de-dados": "Base de Dados",
    "/perfil": "Meu Perfil",
    "/configuracoes": "Página de Configuração",
    "/atividades": "Todas as Atividades",
};

function formatarTempoRelativo(isoDate) {
    if (!isoDate) return "";
    const diffMs = Date.now() - new Date(isoDate).getTime();
    const min = Math.floor(diffMs / 60000);

    if (min < 1) return "Agora";
    if (min < 60) return `Há ${min} min`;

    const horas = Math.floor(min / 60);
    if (horas < 24) return `Há ${horas}h`;

    const dias = Math.floor(horas / 24);
    if (dias === 1) return "Ontem";
    return `Há ${dias} dias`;
}

export function Header() {
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const buscaAtual = pathname === "/empresas" ? searchParams.get("search") || "" : "";
    const [usuario, setUsuario] = useState(obterUsuario);
    const [notificacoesAbertas, setNotificacoesAbertas] = useState(false);
    const [notificacoes, setNotificacoes] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const notifRef = useRef(null);

    useEffect(() => {
        function atualizarUsuario() {
            setUsuario(obterUsuario());
        }

        window.addEventListener("fibra:usuario-atualizado", atualizarUsuario);
        return () => window.removeEventListener("fibra:usuario-atualizado", atualizarUsuario);
    }, []);

    function pesquisarEmpresas(evento) {
        evento.preventDefault();
        const termo = evento.currentTarget.elements.search.value.trim();
        navigate({
            pathname: "/empresas",
            search: termo ? `?search=${encodeURIComponent(termo)}` : "",
        });
    }

    const carregarNotificacoes = useCallback(async () => {
        try {
            const lista = await listarNotificacoes();
            setNotificacoes(lista);
        } catch (err) {
            console.error("Falha ao buscar notificações:", err.message);
        } finally {
            setCarregando(false);
        }
    }, []);

    useEffect(() => {
        const carregamentoInicial = setTimeout(carregarNotificacoes, 0);
        const intervalo = setInterval(carregarNotificacoes, 60000);
        return () => {
            clearTimeout(carregamentoInicial);
            clearInterval(intervalo);
        };
    }, [carregarNotificacoes]);

    const naoLidas = notificacoes.filter((item) => !item.lida).length;

    useEffect(() => {
        function handleCliqueFora(event) {
            if (notifRef.current && !notifRef.current.contains(event.target)) {
                setNotificacoesAbertas(false);
            }
        }
        document.addEventListener("mousedown", handleCliqueFora);
        return () => document.removeEventListener("mousedown", handleCliqueFora);
    }, []);

    function marcarComoLida(id) {
        salvarIdsLidos([...obterIdsLidos(), id]);
        setNotificacoes((prev) =>
            prev.map((item) => (item.id === id ? { ...item, lida: true } : item))
        );
    }

    function marcarTodasComoLidas() {
        const todosIds = notificacoes.map((item) => item.id);
        salvarIdsLidos([...obterIdsLidos(), ...todosIds]);
        setNotificacoes((prev) => prev.map((item) => ({ ...item, lida: true })));
    }

    function renderIconeTipo(tipo) {
        if (tipo === "upload") return <FileSpreadsheet size={16} />;
        if (tipo === "alerta") return <CircleAlert size={16} />;
        return <UserPlus size={16} />;
    }

    return (
        <header className="topbar">
            <div className="brand">
                <strong>FIBRA</strong>
                <span>| Hub de Inovação</span>

                <div className="divider"></div>

                <span>{TITULOS[pathname] ?? ""}</span>
            </div>

            <div className="top-actions">
                <form className="header-search" onSubmit={pesquisarEmpresas} role="search">
                    <input
                        key={`${pathname}:${buscaAtual}`}
                        name="search"
                        type="search"
                        defaultValue={buscaAtual}
                        placeholder="Buscar empresas ou CNPJ..."
                        aria-label="Buscar empresas por nome ou CNPJ"
                    />
                    <button className="search-icon" type="submit" aria-label="Pesquisar empresas">
                        <Search className="i-icons" />
                    </button>
                </form>

                <Link to="/configuracoes" className="icon-button" title="Configurações" aria-label="Abrir configurações">
                    <Settings2 className="i-icons" />
                </Link>

                <div className="notif-wrapper" ref={notifRef}>
                    <button
                        type="button"
                        className="icon-button notif-trigger"
                        onClick={() => {
                            const proximoEstado = !notificacoesAbertas;
                            setNotificacoesAbertas(proximoEstado);
                            if (proximoEstado) carregarNotificacoes();
                        }}
                        aria-label="Abrir notificações"
                        aria-expanded={notificacoesAbertas}
                    >
                        <BellRing className="i-icons" />
                        {naoLidas > 0 && (
                            <span className="notif-badge">{naoLidas}</span>
                        )}
                    </button>

                    {notificacoesAbertas && (
                        <div className="notif-popover" role="dialog" aria-label="Notificações do sistema">
                            <div className="notif-header">
                                <div>
                                    <strong>Notificações</strong>
                                    {naoLidas > 0 && (
                                        <span className="notif-count-pill">{naoLidas} novas</span>
                                    )}
                                </div>

                                {naoLidas > 0 && (
                                    <button
                                        type="button"
                                        className="notif-mark-all"
                                        onClick={marcarTodasComoLidas}
                                    >
                                        <CheckCheck size={14} />
                                        Marcar lidas
                                    </button>
                                )}
                            </div>

                            <div className="notif-list">
                                {carregando ? (
                                    <div className="notif-empty">
                                        Carregando notificações...
                                    </div>
                                ) : notificacoes.length === 0 ? (
                                    <div className="notif-empty">
                                        Nenhuma notificação no momento.
                                    </div>
                                ) : (
                                    notificacoes.map((item) => (
                                        <div
                                            key={item.id}
                                            className={`notif-item ${!item.lida ? "unread" : ""}`}
                                            onClick={() => marcarComoLida(item.id)}
                                        >
                                            <div className={`notif-item-icon ${item.tipo}`}>
                                                {renderIconeTipo(item.tipo)}
                                            </div>
                                            <div className="notif-item-content">
                                                <div className="notif-item-top">
                                                    <strong>{item.titulo}</strong>
                                                    <small>{formatarTempoRelativo(item.createdAt)}</small>
                                                </div>
                                                <p>{item.descricao}</p>
                                            </div>
                                            {!item.lida && <span className="notif-dot" />}
                                        </div>
                                    ))
                                )}
                            </div>

                            <div className="notif-footer">
                                <Link
                                    to="/atividades"
                                    onClick={() => setNotificacoesAbertas(false)}
                                >
                                    Ver histórico completo de atividades
                                </Link>
                            </div>
                        </div>
                    )}
                </div>

                <Link to="/perfil" className="user">
                    <strong>{usuario?.name || "Usuário"}</strong>
                    <small>{usuario?.jobTitle || ROTULOS_PERFIL[usuario?.role] || "Perfil"}</small>
                </Link>
            </div>
        </header>
    );
}