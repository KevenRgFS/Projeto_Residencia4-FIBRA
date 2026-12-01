const express = require("express");
const pool = require("../db");
const { asyncRoute } = require("../errors");

const router = express.Router();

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

router.get(
    "/",
    asyncRoute(async (req, res) => {
        const limiteParam = Number(req.query.limite);
        const limite = Number.isInteger(limiteParam) && limiteParam > 0
            ? Math.min(limiteParam, 100)
            : 12;

        const result = await pool.query(
            `
            SELECT 
                a.id,
                a.action,
                a.resource,
                a.created_at,
                u.name AS user_name
            FROM audit_logs a
            LEFT JOIN users u ON u.id = a.user_id
            ORDER BY a.created_at DESC
            LIMIT $1
            `,
            [limite]
        );

        const notificacoes = result.rows.map((row) => {
            const formatada = formatarNotificacao(row);
            return {
                id: row.id,
                titulo: formatada.titulo,
                descricao: formatada.descricao,
                tipo: formatada.tipo,
                createdAt: row.created_at,
            };
        });

        res.json({ notificacoes });
    })
);

module.exports = router;