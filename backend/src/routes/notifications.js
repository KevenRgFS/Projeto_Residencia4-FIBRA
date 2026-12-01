function formatarNotificacao(log) {
    const ator = log.user_name || "Sistema";
    const acao = (log.action || "").toLowerCase();
    const recurso = (log.resource || "").toLowerCase();

    const mapaAcoes = {
        "auth.login": {
            titulo: "Acesso realizado",
            descricao: `${ator} entrou no sistema.`,
            tipo: "usuario",
        },
        "auth.reset_password": {
            titulo: "Senha redefinida",
            descricao: `${ator} recuperou sua conta com sucesso.`,
            tipo: "alerta",
        },
        "auth.change_password": {
            titulo: "Senha alterada",
            descricao: `${ator} alterou a própria senha.`,
            tipo: "alerta",
        },
        "sync.hubspot": {
            titulo: "Sincronização com HubSpot",
            descricao: `${ator} sincronizou os dados das empresas com o HubSpot.`,
            tipo: "upload",
        },
    };

    if (mapaAcoes[acao]) {
        return mapaAcoes[acao];
    }

    if (acao.includes("import") || recurso.includes("import") || acao.includes("sync")) {
        return {
            titulo: "Sincronização / Importação",
            descricao: `${ator} atualizou os registros da base de empresas.`,
            tipo: "upload",
        };
    }

    if (acao.includes("password") || acao.includes("reset") || acao.includes("delete") || acao.includes("risk")) {
        return {
            titulo: "Alerta de segurança / cadastro",
            descricao: `${ator} realizou uma alteração de segurança em ${log.resource || "sistema"}.`,
            tipo: "alerta",
        };
    }

    return {
        titulo: "Atualização no sistema",
        descricao: `${ator} realizou uma atualização${log.resource ? ` em ${log.resource}` : ""}.`,
        tipo: "usuario",
    };
}