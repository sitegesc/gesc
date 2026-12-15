import "server-only";

import { createClient } from "@supabase/supabase-js";

import { SUPABASE_SECRET_KEY, SUPABASE_URL } from "./env";

// Cliente com a chave secreta: ignora o RLS. Só para o servidor —
// gravar os formulários públicos e gerenciar usuários do admin. Nunca
// importar em componente cliente ("server-only" garante isso no build).
export function supabaseServico() {
  return createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
