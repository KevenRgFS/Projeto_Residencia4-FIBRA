const tabelaEmpresas = document.getElementById("empresas");
const botaoAtualizar = document.getElementById("atualizarEmpresas");
const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchCompanies");
const contadorEmpresas = document.getElementById("contador");
const loginDialog = document.getElementById("loginDialog");
const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");
const loginSubmit = document.getElementById("loginSubmit");
const companyDialog = document.getElementById("companyDialog");
const companyForm = document.getElementById("companyForm");
const companyFormError = document.getElementById("companyFormError");
const companyFormSubmit = document.getElementById("companyFormSubmit");
const companyCreateButton = document.getElementById("cadastrarEmpresa");
const apiStatus = document.getElementById("apiStatus");
const authAction = document.getElementById("authAction");
const userName = document.getElementById("userName");
const userRole = document.getElementById("userRole");
const settingsButton = document.getElementById("settingsButton");
const settingsDialog = document.getElementById("settingsDialog");
const settingsLogoutButton = document.getElementById("settingsLogoutButton");
const darkModeToggle = document.getElementById("darkModeToggle");
const API_URL = "http://localhost:3000/api/v1";
const TOKEN_KEY = "fibra_api_token";
const USER_KEY = "fibra_api_user";
const THEME_KEY = "fibra_theme";
let empresasRequestId = 0;
let buscaTimeout;

function definirModoEscuro(ativado) {
    document.body.classList.toggle("dark-mode", ativado);
    darkModeToggle.checked = ativado;
    localStorage.setItem(THEME_KEY, ativado ? "dark" : "light");
}

definirModoEscuro(localStorage.getItem(THEME_KEY) === "dark");

function mostrarLogin() {
    if (!loginDialog.open) loginDialog.showModal();
}

function definirUsuario(usuario) {
    userName.textContent = usuario?.name || "Não autenticado";
    userRole.textContent = usuario?.role || "Faça login para carregar os dados";
    authAction.textContent = usuario ? "Sair" : "Entrar";
    companyCreateButton.hidden = !["admin", "gestor", "analista"].includes(usuario?.role);
}

function limparEmpresas() {
    empresasRequestId++;
    clearTimeout(buscaTimeout);
    tabelaEmpresas.replaceChildren();
    contadorEmpresas.textContent = "0";
}

function encerrarSessao() {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    definirUsuario(null);
    limparEmpresas();
    companyForm.reset();
    companyDialog.close();
    apiStatus.textContent = "Sessão encerrada.";
    mostrarLogin();
}

async function lerResposta(resposta) {
    const dados = await resposta.json().catch(() => ({}));
    if (!resposta.ok) {
        throw new Error(dados.error || `A API respondeu com status ${resposta.status}.`);
    }
    return dados;
}

async function carregarEmpresas(mensagemSucesso) {
    const requestId = ++empresasRequestId;
    const token = sessionStorage.getItem(TOKEN_KEY);
    if (!token) {
        mostrarLogin();
        return;
    }

    botaoAtualizar.disabled = true;
    const termoBusca = searchInput.value.trim();
    const parametros = new URLSearchParams({ perPage: "100" });
    if (termoBusca) parametros.set("search", termoBusca);
    apiStatus.textContent = termoBusca ? "Pesquisando empresas..." : "Carregando empresas da API...";

    try {
        const resposta = await fetch(`${API_URL}/empresas?${parametros}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        const resultado = await lerResposta(resposta);
        if (requestId !== empresasRequestId) return;

        const empresas = resultado.data;
        if (!Array.isArray(empresas)) {
            throw new Error("A resposta da API não contém uma lista de empresas.");
        }

        tabelaEmpresas.replaceChildren();
        if (empresas.length === 0 && termoBusca) {
            const linha = document.createElement("tr");
            const celula = document.createElement("td");
            celula.colSpan = 7;
            celula.textContent = "Nenhuma empresa encontrada.";
            linha.appendChild(celula);
            tabelaEmpresas.appendChild(linha);
        }

        empresas.forEach((empresa) => {
            const linha = document.createElement("tr");
            const valores = [
                empresa.name,
                empresa.sector || "—",
                empresa.size || "—",
                empresa.engagementScore ?? "—",
                "—",
                empresa.riskLevel || empresa.potential || "—",
                "⋮",
            ];
            valores.forEach((valor) => {
                const celula = document.createElement("td");
                celula.textContent = String(valor);
                linha.appendChild(celula);
            });
            tabelaEmpresas.appendChild(linha);
        });

        const total = resultado.pagination?.total ?? empresas.length;
        contadorEmpresas.textContent = String(total);
        apiStatus.textContent = mensagemSucesso || (termoBusca
            ? `${total} empresa(s) encontrada(s) para "${termoBusca}".`
            : `${empresas.length} empresa(s) carregada(s).`);
    } catch (erro) {
        if (requestId !== empresasRequestId) return;

        if (erro instanceof TypeError) {
            apiStatus.textContent = "Não foi possível conectar à API. Verifique se o backend está ativo em localhost:3000.";
        } else {
            apiStatus.textContent = erro.message;
        }
        if (/token inválido|expirado|autenticação necessária/i.test(erro.message)) {
            sessionStorage.removeItem(TOKEN_KEY);
            sessionStorage.removeItem(USER_KEY);
            definirUsuario(null);
            mostrarLogin();
        }
    } finally {
        if (requestId === empresasRequestId) botaoAtualizar.disabled = false;
    }
}

loginForm.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    loginError.hidden = true;
    loginSubmit.disabled = true;
    loginSubmit.textContent = "Autenticando...";

    try {
        const resposta = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: loginForm.elements.email.value,
                password: loginForm.elements.password.value,
            }),
        });
        const resultado = await lerResposta(resposta);
        sessionStorage.setItem(TOKEN_KEY, resultado.token);
        sessionStorage.setItem(USER_KEY, JSON.stringify(resultado.user));
        definirUsuario(resultado.user);
        loginForm.reset();
        loginDialog.close();
        await carregarEmpresas();
    } catch (erro) {
        loginError.textContent = erro instanceof TypeError
            ? "Não foi possível conectar à API. Confirme se o backend está ativo em localhost:3000."
            : erro.message;
        loginError.hidden = false;
    } finally {
        loginSubmit.disabled = false;
        loginSubmit.textContent = "Entrar";
    }
});

companyCreateButton.addEventListener("click", () => {
    if (!sessionStorage.getItem(TOKEN_KEY)) {
        mostrarLogin();
        return;
    }

    companyFormError.hidden = true;
    companyDialog.showModal();
    companyForm.elements.name.focus();
});

document.getElementById("companyFormClose").addEventListener("click", () => companyDialog.close());
document.getElementById("companyFormCancel").addEventListener("click", () => companyDialog.close());

companyForm.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    companyFormError.hidden = true;

    const formData = new FormData(companyForm);
    const empresa = Object.fromEntries(
        [...formData.entries()].filter(([, value]) => String(value).trim() !== "")
    );

    if (empresa.cnpj) {
        empresa.cnpj = empresa.cnpj.replace(/\D/g, "");
        if (empresa.cnpj.length !== 14) {
            companyFormError.textContent = "O CNPJ deve conter 14 dígitos.";
            companyFormError.hidden = false;
            return;
        }
    }

    if (empresa.employeeCount !== undefined) {
        empresa.employeeCount = Number(empresa.employeeCount);
    }

    companyFormSubmit.disabled = true;
    companyFormSubmit.textContent = "Salvando...";

    try {
        const resposta = await fetch(`${API_URL}/empresas`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer " + sessionStorage.getItem(TOKEN_KEY),
            },
            body: JSON.stringify(empresa),
        });
        const resultado = await lerResposta(resposta);

        companyForm.reset();
        companyDialog.close();
        await carregarEmpresas(`Empresa "${resultado.data.name}" cadastrada com sucesso.`);
    } catch (erro) {
        companyFormError.textContent = erro instanceof TypeError
            ? "Não foi possível conectar à API. Verifique se o backend está ativo em localhost:3000."
            : erro.message;
        companyFormError.hidden = false;

        if (/token inválido|expirado|autenticação necessária/i.test(erro.message)) {
            sessionStorage.removeItem(TOKEN_KEY);
            sessionStorage.removeItem(USER_KEY);
            definirUsuario(null);
            companyDialog.close();
            mostrarLogin();
        }
    } finally {
        companyFormSubmit.disabled = false;
        companyFormSubmit.textContent = "Cadastrar empresa";
    }
});

authAction.addEventListener("click", () => {
    if (sessionStorage.getItem(TOKEN_KEY)) {
        encerrarSessao();
    } else {
        mostrarLogin();
    }
});

settingsButton.addEventListener("click", () => {
    settingsLogoutButton.hidden = !sessionStorage.getItem(TOKEN_KEY);
    settingsDialog.showModal();
});
settingsLogoutButton.addEventListener("click", () => {
    settingsDialog.close();
    encerrarSessao();
});
darkModeToggle.addEventListener("change", () => definirModoEscuro(darkModeToggle.checked));

botaoAtualizar.addEventListener("click", () => carregarEmpresas());
searchButton.addEventListener("click", () => carregarEmpresas());
searchInput.addEventListener("input", () => {
    clearTimeout(buscaTimeout);
    buscaTimeout = setTimeout(() => carregarEmpresas(), 300);
});
searchInput.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter") {
        clearTimeout(buscaTimeout);
        carregarEmpresas();
    }
});

const usuarioSalvo = sessionStorage.getItem(USER_KEY);
if (usuarioSalvo) {
    try {
        definirUsuario(JSON.parse(usuarioSalvo));
    } catch {
        sessionStorage.removeItem(USER_KEY);
    }
}
if (sessionStorage.getItem(TOKEN_KEY)) {
    carregarEmpresas();
} else {
    mostrarLogin();
}
