import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { estaLogado, solicitarRecuperacaoSenha } from "../../services/autenticacaoService";
import "./Login.css";

export function RecuperarSenha() {
  const [email, setEmail] = useState("");
  const [aviso, setAviso] = useState(null);
  const [sucesso, setSucesso] = useState(null);
  const [enviando, setEnviando] = useState(false);

  if (estaLogado()) return <Navigate to="/painel" replace />;

  async function enviar(e) {
    e.preventDefault();
    setAviso(null);
    setSucesso(null);

    if (!email.trim()) {
      setAviso("Informe o e-mail cadastrado.");
      return;
    }

    setEnviando(true);
    try {
      const resposta = await solicitarRecuperacaoSenha(email);
      setSucesso(
        resposta.message ||
          "Solicitação aprovada! Verifique sua caixa de entrada para redefinir sua senha."
      );
      setEmail("");
    } catch (erro) {
      setAviso(erro.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="login">
      <section className="login-cartao">
        <h1 className="login-marca">FIBRA</h1>
        <p className="login-subtitulo">Recuperar Senha</p>

        <form onSubmit={enviar} noValidate>
          <label className="login-campo">
            E-mail
            <input
              type="email"
              placeholder="Digite seu e-mail cadastrado.."
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={enviando}
            />
          </label>

          {aviso && <p className="login-aviso" role="alert">{aviso}</p>}

          {sucesso && (
            <div className="login-instrucao-senha" role="status">
              <strong>Solicitação enviada</strong>
              <p style={{ margin: "6px 0 0" }}>{sucesso}</p>
            </div>
          )}

          <button
            type="submit"
            className="login-entrar"
            style={{ marginTop: "32px" }}
            disabled={enviando}
          >
            {enviando ? "Verificando..." : "Enviar"}
          </button>
        </form>

        <Link to="/login" className="login-link login-acesso" style={{ textAlign: "center" }}>
          Voltar para o Login
        </Link>
      </section>

      <div className="login-faixa" />
    </main>
  );
}