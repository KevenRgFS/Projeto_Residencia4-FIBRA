import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { entrar, estaLogado } from "../../services/autenticacaoService";
import "./Login.css";

export function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", senha: "" });
  const [aviso, setAviso] = useState(null);
  const [enviando, setEnviando] = useState(false);

  // quem já está logado vai direto para o painel
  if (estaLogado()) return <Navigate to="/painel" replace />;

  function alterar(campo, valor) {
    setForm((atual) => ({ ...atual, [campo]: valor }));
  }

  async function enviar(e) {
    e.preventDefault();

    if (!form.email.trim() || !form.senha) {
      setAviso("Preencha o e-mail e a senha para entrar.");
      return;
    }

    setEnviando(true);
    setAviso(null);
    try {
      await entrar(form.email.trim(), form.senha);
      navigate("/painel", { replace: true });
    } catch (erro) {
      setAviso(erro.message);
      setEnviando(false);
    }
  }

  return (
    <main className="login">
      <section className="login-cartao">
        <h1 className="login-marca">FIBRA</h1>
        <p className="login-subtitulo">Hub de Inovação</p>

        <form onSubmit={enviar}>
          <label className="login-campo">
            E-mail
            <input
              type="email"
              placeholder="Digite seu e-mail"
              autoComplete="username"
              value={form.email}
              onChange={(e) => alterar("email", e.target.value)}
              required
            />
          </label>

          <label className="login-campo">
            Senha
            <input
              type="password"
              placeholder="Digite sua senha.."
              autoComplete="current-password"
              value={form.senha}
              onChange={(e) => alterar("senha", e.target.value)}
              required
            />
          </label>

          <Link to="/recuperar-senha" className="login-link">
            Esqueceu a senha?
          </Link>

          {aviso && <p className="login-aviso" role="alert">{aviso}</p>}

          <button type="submit" className="login-entrar" disabled={enviando}>
            {enviando ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <Link
          to="/solicitar-acesso"
          className="login-link login-acesso"
          style={{ textAlign: "center" }}
        >
          Solicite Acesso
        </Link>
      </section>

      <div className="login-faixa" />
    </main>
  );
}