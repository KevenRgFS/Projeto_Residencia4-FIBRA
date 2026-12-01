import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { estaLogado } from "../../services/autenticacaoService";
import { enviarSolicitacaoAcesso } from "../../services/solicitacaoAcessoService";
import { formatarTelefone } from "../../utils/entradaManual";
import {
  PERFIS_SOLICITACAO,
  MAX_JUSTIFICATIVA,
  criarEstadoInicialSolicitacao,
  validarSolicitacaoAcesso,
  montarPayloadSolicitacaoAcesso,
} from "../../utils/solicitacaoAcesso";
import "./Login.css";

export function SolicitarAcesso() {
  const [form, setForm] = useState(criarEstadoInicialSolicitacao);
  const [erros, setErros] = useState([]);
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  if (estaLogado()) return <Navigate to="/painel" replace />;

  function alterar(campo, valor) {
    const valorFinal = campo === "telefone" ? formatarTelefone(valor) : valor;
    setForm((atual) => ({ ...atual, [campo]: valorFinal }));
  }

  async function enviar(e) {
    e.preventDefault();
    setErros([]);
    setEnviado(false);

    const validacao = validarSolicitacaoAcesso(form);
    if (!validacao.valido) {
      setErros(validacao.erros);
      return;
    }

    setEnviando(true);
    try {
      const payload = montarPayloadSolicitacaoAcesso(form);
      await enviarSolicitacaoAcesso(payload);
      setForm(criarEstadoInicialSolicitacao());
      setEnviado(true);
    } catch (erro) {
      setErros([erro.message]);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="login">
      <section className="login-cartao login-cartao-amplo">
        <h1 className="login-marca">FIBRA</h1>
        <p className="login-subtitulo">Solicitar Acesso</p>

        {enviado ? (
          <div className="login-instrucao-senha" role="status">
            <strong>Solicitação enviada com sucesso!</strong>
            <p style={{ margin: "8px 0 0" }}>
              Seu pedido foi registrado com status <strong>pendente</strong> e será
              analisado por um administrador do Hub de Inovação da FIBRA.
            </p>
          </div>
        ) : (
          <form onSubmit={enviar} noValidate>
            <div className="login-grade-dupla">
              <label className="login-campo login-campo-cheio">
                Nome completo *
                <input
                  type="text"
                  placeholder="Digite seu nome completo"
                  autoComplete="name"
                  value={form.nome}
                  onChange={(e) => alterar("nome", e.target.value)}
                  disabled={enviando}
                />
              </label>

              <label className="login-campo">
                E-mail corporativo *
                <input
                  type="email"
                  placeholder="nome@empresa.com.br"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => alterar("email", e.target.value)}
                  disabled={enviando}
                />
              </label>

              <label className="login-campo">
                Telefone
                <input
                  type="tel"
                  placeholder="(00) 00000-0000"
                  autoComplete="tel"
                  value={form.telefone}
                  onChange={(e) => alterar("telefone", e.target.value)}
                  disabled={enviando}
                />
              </label>

              <label className="login-campo">
                Empresa ou Sindicato *
                <input
                  type="text"
                  placeholder="Nome da empresa ou sindicato"
                  value={form.empresaOrganizacao}
                  onChange={(e) => alterar("empresaOrganizacao", e.target.value)}
                  disabled={enviando}
                />
              </label>

              <label className="login-campo">
                Cargo
                <input
                  type="text"
                  placeholder="Ex.: Analista, Gerente, Diretor"
                  value={form.cargo}
                  onChange={(e) => alterar("cargo", e.target.value)}
                  disabled={enviando}
                />
              </label>

              <label className="login-campo login-campo-cheio">
                Perfil desejado *
                <select
                  value={form.perfilDesejado}
                  onChange={(e) => alterar("perfilDesejado", e.target.value)}
                  disabled={enviando}
                >
                  {PERFIS_SOLICITACAO.map((perfil) => (
                    <option key={perfil.valor} value={perfil.valor}>
                      {perfil.rotulo}
                    </option>
                  ))}
                </select>
              </label>

              <label className="login-campo login-campo-cheio">
                Justificativa (opcional)
                <textarea
                  rows={3}
                  maxLength={MAX_JUSTIFICATIVA}
                  placeholder="Conte brevemente por que precisa de acesso à plataforma..."
                  value={form.justificativa}
                  onChange={(e) => alterar("justificativa", e.target.value)}
                  disabled={enviando}
                />
              </label>
            </div>

            {erros.length > 0 && (
              <ul className="login-aviso login-lista-erros" role="alert">
                {erros.map((erro, idx) => (
                  <li key={`${idx}-${erro}`}>{erro}</li>
                ))}
              </ul>
            )}

            <button
              type="submit"
              className="login-entrar login-entrar-compacto"
              disabled={enviando}
            >
              {enviando ? "Enviando..." : "Enviar solicitação"}
            </button>
          </form>
        )}

        <Link
          to="/login"
          className="login-link login-acesso"
          style={{ textAlign: "center" }}
        >
          Voltar para o Login
        </Link>
      </section>

      <div className="login-faixa" />
    </main>
  );
}
