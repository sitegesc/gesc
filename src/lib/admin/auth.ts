import "server-only";

import { redirect } from "next/navigation";

import { supabaseConfigurado } from "@/lib/supabase/env";
import { supabaseSessao } from "@/lib/supabase/sessao";

/**
 * Garante que quem chama é um admin logado. Usar no começo de TODA
 * página, rota e server action do /admin (o proxy só filtra o grosso).
 * Retorna o cliente com a sessão do admin (passa pelo RLS).
 */
export async function exigirAdmin() {
  if (!supabaseConfigurado) redirect("/admin/login?erro=config");

  const supabase = await supabaseSessao();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: admin } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!admin) redirect("/admin/login?erro=sem-acesso");

  return { supabase, user };
}
