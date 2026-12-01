const express = require("express");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const { z } = require("zod");
const pool = require("../db");
const { AppError, asyncRoute } = require("../errors");
const { recordAudit } = require("../audit");

const router = express.Router();
const loginSchema = z.object({
    email: z.string().email().max(254),
    password: z.string().min(1).max(200),
});

const forgotPasswordSchema = z.object({
    email: z.string().email().max(254),
});

const resetPasswordSchema = z.object({
    token: z.string().min(1),
    novaSenha: z.string().min(6).max(200),
});

router.post("/login", asyncRoute(async (req, res) => {
    const { email, password } = loginSchema.parse(req.body);
    if (!process.env.JWT_SECRET) throw new AppError(500, "JWT_SECRET não configurado.");

    const result = await pool.query(
        `SELECT id, name, email, password_hash, role, status, company_id
         FROM users WHERE lower(email) = lower($1)`,
        [email]
    );
    const user = result.rows[0];
    if (!user || user.status !== "ativo" || !(await bcrypt.compare(password, user.password_hash))) {
        throw new AppError(401, "E-mail ou senha inválidos.");
    }
    
    req.user = { id: user.id };
    await recordAudit(req, "user.login", "auth", user.id);

    await pool.query("UPDATE users SET last_access_at = NOW() WHERE id = $1", [user.id]);
    const token = jwt.sign(
        { id: user.id, role: user.role, name: user.name, companyId: user.company_id },
        process.env.JWT_SECRET,
        { expiresIn: "8h", issuer: "fibra-api", audience: "fibra-platform" }
    );
    res.json({ token, tokenType: "Bearer", expiresIn: 28800, user: { id: user.id, name: user.name, email: user.email, role: user.role, companyId: user.company_id } });
}));

router.post("/forgot-password", asyncRoute(async (req, res) => {
    const { email } = forgotPasswordSchema.parse(req.body);

    const result = await pool.query(
        "SELECT id, email, status FROM users WHERE lower(email) = lower($1)",
        [email]
    );
    const user = result.rows[0];

    if (!user || user.status !== "ativo") {
        throw new AppError(404, "Solicitação negada: este e-mail não está cadastrado ou ativo no sistema.");
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 3600000);

    await pool.query(
        "UPDATE users SET reset_token = $1, reset_token_expires = $2 WHERE id = $3",
        [token, expires, user.id]
    );

    const frontendUrl = process.env.FRONTEND_URL || "https://projeto-residencia4-fibra.vercel.app";
    const resetLink = `${frontendUrl}/redefinir-senha?token=${token}`;

    if (process.env.SMTP_HOST) {
        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT || 587),
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });

        await transporter.sendMail({
            from: `"Sistema FIBRA" <${process.env.SMTP_USER}>`,
            to: user.email,
            subject: "Redefinição de Senha - Projeto FIBRA",
            html: `
                <p>Você solicitou a redefinição de sua senha.</p>
                <p>Clique no link abaixo para criar uma nova senha (válido por 1 hora):</p>
                <a href="${resetLink}">${resetLink}</a>
            `,
        });
    }

    res.json({
        message: "E-mail válido! Enviamos um link de redefinição para sua caixa de entrada.",
    });
}));

router.post("/reset-password", asyncRoute(async (req, res) => {
    const { token, novaSenha } = resetPasswordSchema.parse(req.body);

    const result = await pool.query(
        "SELECT id FROM users WHERE reset_token = $1 AND reset_token_expires > NOW() AND status = 'ativo'",
        [token]
    );
    const user = result.rows[0];

    if (!user) {
        throw new AppError(400, "Link inválido ou expirado. Solicite uma nova recuperação de senha.");
    }

    const passwordHash = await bcrypt.hash(novaSenha, 10);

    await pool.query(
        "UPDATE users SET password_hash = $1, reset_token = NULL, reset_token_expires = NULL WHERE id = $2",
        [passwordHash, user.id]
    );

    req.user = { id: user.id };
    await recordAudit(req, "user.password_reset", "auth", user.id);

    res.json({ message: "Senha alterada com sucesso!" });
}));

module.exports = router;