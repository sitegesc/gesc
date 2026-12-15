"use server";

import { redirect } from "next/navigation";

import { supabaseSessao } from "@/lib/supabase/sessao";

export async function entrar(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const senha = String(formData.get("senha") ?? "");
  if (!email || !senha) redirect("/admin/login?erro=campos");

  const supabase = await supabaseSessao();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password: senha,
  });
  if (error) redirect("/admin/login?erro=credenciais");

  redirect("/admin");
}

export async function sair() {
  const supabase = await supabaseSessao();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
