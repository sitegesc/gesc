"use server";

import { erroBanco, voltar } from "@/lib/admin/acoes";
import { exigirAdmin } from "@/lib/admin/auth";

export async function apagarInscricao(id: string, volta: string) {
  const { supabase } = await exigirAdmin();
  const { error } = await supabase.from("inscricoes").delete().eq("id", id);
  if (error) voltar(volta, { erro: erroBanco(error) });
  voltar(volta, { ok: "Inscrição apagada." });
}
