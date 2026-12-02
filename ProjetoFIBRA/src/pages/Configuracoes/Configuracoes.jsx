import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlterarSenha } from "./AlterarSenha";
import { DuasEtapas } from "./DuasEtapas";
import { SessoesAtivas } from "./SessoesAtivas";
import { SolicitacoesAcesso } from "./SolicitacoesAcesso";
import { sair } from "../../services/autenticacaoService";

import "./configuracoes.css";


export function Configuracoes(){
const navigate = useNavigate();
const [modoEscuro, setModoEscuro] = useState(() => localStorage.getItem("fibra_theme") === "dark");

useEffect(() => {
    document.body.classList.toggle("dark-mode", modoEscuro);
    localStorage.setItem("fibra_theme", modoEscuro ? "dark" : "light");
}, [modoEscuro]);

function sairDaConta() {
    sair();
    navigate("/", { replace: true });
}

return(
    <section className="configuracoes">
        <h2>Preferências</h2>
        <div className="config-preferencia">
            <div>
                <strong>Modo escuro</strong>
                <p>Ative uma aparência escura para o site.</p>
            </div>
            <label className="config-switch" htmlFor="modoEscuro">
                <input
                    id="modoEscuro"
                    type="checkbox"
                    checked={modoEscuro}
                    onChange={(evento) => setModoEscuro(evento.target.checked)}
                />
                <span>Ativar modo escuro</span>
            </label>
        </div>

        <div className="config-sair">
            <div>
                <strong>Sessão</strong>
                <p>Encerre sua sessão e volte para a tela de login.</p>
            </div>
            <button type="button" className="config-btn-sair" onClick={sairDaConta}>
                Sair da conta
            </button>
        </div>

        <h2>Segurança</h2>
        <p>Gerencie sua senha:</p>
        <AlterarSenha/>
        <DuasEtapas/>
        <SessoesAtivas/>
        <SolicitacoesAcesso/>
    </section>
    );
}