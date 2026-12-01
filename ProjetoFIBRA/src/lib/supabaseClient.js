import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const chaveAnon = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabaseConfigurado = Boolean(url && chaveAnon);

if (!supabaseConfigurado) {
  console.warn(
    "VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY não configurados no .env.local — executando em modo de teste local."
  );
}

export const supabase = supabaseConfigurado
  ? createClient(url, chaveAnon)
  : null;
