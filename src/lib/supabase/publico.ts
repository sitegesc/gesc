import "server-only";

import { createClient } from "@supabase/supabase-js";

import { SUPABASE_PUBLIC_KEY, SUPABASE_URL } from "./env";

// Cliente só de leitura do conteúdo público (sem cookies, para as páginas
// poderem ser estáticas/ISR). O que ele enxerga é decidido pelas políticas
// RLS: só itens publicados/ativos.
export function supabasePublico() {
  return createClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
