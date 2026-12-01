import { useState } from "react";

export function AlterarSenha() {
    const [senhaAtual, setSenhaAtual] = useState("");
    const [novaSenha, setNovaSenha] = useState("");
    const [confirmarSenha, setConfirmarSenha] = useState("");
    const [aviso, setAviso] = useState(null);

    function handleSalvar(e) {
        e.preventDefault();
        setAviso(null);

        if (!senhaAtual || !novaSenha || !confirmarSenha) {
            setAviso({ tipo: "erro", texto: "Preencha todos os campos de senha." });
            return;
        }
        if (novaSenha.length < 6) {
            setAviso({ tipo: "erro", texto: "A nova senha deve ter pelo menos 6 caracteres." });
            return;
        }
        if (novaSenha !== confirmarSenha) {
            setAviso({ tipo: "erro", texto: "A confirmação não confere com a nova senha." });
            return;
        }

        setAviso({ tipo: "ok", texto: "Senha atualizada com sucesso." });
        setSenhaAtual("");
        setNovaSenha("");
        setConfirmarSenha("");
    }

    return (
        <form className="alterar-senha-box" onSubmit={handleSalvar}>
            <h3>Alterar senha</h3>

            <div className="alterar-senha-campos">
                <label>
                    <span>Senha atual</span>
                    <input
                        type="password"
                        value={senhaAtual}
                        onChange={(e) => setSenhaAtual(e.target.value)}
                        placeholder="Digite sua senha atual"
                    />
                </label>

                <label>
                    <span>Nova senha</span>
                    <input
                        type="password"
                        value={novaSenha}
                        onChange={(e) => setNovaSenha(e.target.value)}
                        placeholder="Mínimo 6 caracteres"
                    />
                </label>

                <label>
                    <span>Confirmar nova senha</span>
                    <input
                        type="password"
                        value={confirmarSenha}
                        onChange={(e) => setConfirmarSenha(e.target.value)}
                        placeholder="Repita a nova senha"
                    />
                </label>
            </div>

            {aviso && (
                <p className={`config-aviso ${aviso.tipo}`}>{aviso.texto}</p>
            )}

            <div className="alterar-senha-acoes">
                <button type="submit" className="btn-salvar-senha">
                    Salvar senha
                </button>
            </div>
        </form>
    );
}