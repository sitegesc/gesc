"use server";

import { voltar } from "@/lib/admin/acoes";
import { exigirAdmin } from "@/lib/admin/auth";

export async function trocarSenha(formData: FormData) {
  const { supabase } = await exigirAdmin();
  const senha = String(formData.get("senha") ?? "");
  const confirmar = String(formData.get("confirmar") ?? "");
  if (senha.length < 10) voltar("/admin/conta", { erro: "A senha precisa ter pelo menos 10 caracteres." });
  if (senha !== confirmar) voltar("/admin/conta", { erro: "As senhas não conferem." });

  const { error } = await supabase.auth.updateUser({ password: senha });
  if (error) voltar("/admin/conta", { erro: `Não foi possível trocar: ${error.message}` });
  voltar("/admin/conta", { ok: "Senha alterada." });
}
