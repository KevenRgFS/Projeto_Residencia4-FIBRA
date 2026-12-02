import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom"
import { Login } from "./pages/login/Login";
import { RotaProtegida } from "./components/RotaProtegida";
import { PainelGeral } from "./pages/PainelGeral/PainelGeral";
import { Perfil } from "./pages/Perfil/Perfil";
import { DiretorioEmpresas } from "./pages/DiretorioEmpresas";
import { BasedeDados } from "./pages/BasedeDados/BaseDeDados";
import { Layout } from "./components/Layout";
import { Configuracoes } from "./pages/Configuracoes/Configuracoes";
import { Atividades } from "./pages/Atividades/Atividades";
import './App.css'
import { RecuperarSenha } from "./pages/login/RecuperarSenha";
import { RedefinirSenha } from "./pages/login/RedefinirSenha";
import { SolicitarAcesso } from "./pages/login/SolicitarAcesso";


function App() {
  useEffect(() => {
    document.body.classList.toggle("dark-mode", localStorage.getItem("fibra_theme") === "dark");
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/recuperar-senha" element={<RecuperarSenha />} />
        <Route path="/redefinir-senha" element={<RedefinirSenha />} />
        <Route path="/solicitar-acesso" element={<SolicitarAcesso />} />

        <Route element={<RotaProtegida />}>
          <Route element={<Layout />}>
            <Route path="/painel" element={<PainelGeral />} />
            <Route path="/perfil" element={<Perfil />} />
            <Route path="/empresas" element={<DiretorioEmpresas />} />
            <Route path="/base-de-dados" element={<BasedeDados />} />
            <Route path="/configuracoes" element={<Configuracoes />} />
            <Route path="/atividades" element={<Atividades />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App
