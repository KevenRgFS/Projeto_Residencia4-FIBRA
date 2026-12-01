const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1";
const STORAGE_KEY = "fibra_notificacoes_lidas";

export function obterIdsLidos() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

export function salvarIdsLidos(ids) {
    try {
        const unicos = Array.from(new Set(ids)).slice(-100);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(unicos));
    } catch {
    }
}

export async function listarNotificacoes(limite = 12) {
    const token = localStorage.getItem("token");

    const response = await fetch(`${API_URL}/notificacoes?limite=${limite}`, {
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Erro ao carregar notificações.");
    }

    const idsLidos = obterIdsLidos();

    return (data.notificacoes || []).map((item) => ({
        ...item,
        lida: idsLidos.includes(item.id),
    }));
}