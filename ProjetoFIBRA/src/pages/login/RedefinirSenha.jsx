import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { redefinirSenha } from "../../services/autenticacaoService";
import "./Login.css";

export function RedefinirSenha() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token");

  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [aviso, setAviso] = useState(null);
  const [sucesso, setSucesso] = useState(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setAviso(null);
    setSucesso(null);

    if (novaSenha.length < 6) {
      setAviso("A nova senha deve ter pelo menos 6 caracteres.");
      return;
    }

    if (novaSenha !== confirmarSenha) {
      setAviso("As senhas digitadas não coincidem. Verifique e tente novamente.");
      return;
    }

    setEnviando(true);
    try {
      await redefinirSenha(token, novaSenha);
      setSucesso("Senha redefinida com sucesso! Redirecionando para o login...");

      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 2500);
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
        <p className="login-subtitulo">Nova Senha</p>

        <form onSubmit={enviar} noValidate>
          <label className="login-campo">
            Nova senha
            <input
              type="password"
              placeholder="Digite a nova senha.."
              autoComplete="new-password"
              value={novaSenha}
              onChange={(e) => setNovaSenha(e.target.value)}
              disabled={enviando || Boolean(sucesso)}
            />
          </label>

          <label className="login-campo">
            Confirmar nova senha
            <input
              type="password"
              placeholder="Repita a nova senha.."
              autoComplete="new-password"
              value={confirmarSenha}
              onChange={(e) => setConfirmarSenha(e.target.value)}
              disabled={enviando || Boolean(sucesso)}
            />
          </label>

          {aviso && <p className="login-aviso" role="alert">{aviso}</p>}

          {sucesso && (
            <div className="login-instrucao-senha" role="status">
              <strong>Senha atualizada</strong>
              <p style={{ margin: "6px 0 0" }}>{sucesso}</p>
            </div>
          )}

          <button
            type="submit"
            className="login-entrar"
            style={{ marginTop: "32px" }}
            disabled={enviando || Boolean(sucesso)}
          >
            {enviando ? "Salvando..." : "Salvar"}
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