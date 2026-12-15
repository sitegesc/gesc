"use server";

import { erroBanco, texto, voltar } from "@/lib/admin/acoes";
import { exigirAdmin } from "@/lib/admin/auth";

const STATUS = ["nova", "em_analise", "aprovada", "recusada"];

export async function mudarStatus(id: string, volta: string, formData: FormData) {
  const { supabase } = await exigirAdmin();
  const status = texto(formData, "status");
  if (!STATUS.includes(status)) voltar(volta, { erro: "Situação inválida." });
  const { error } = await supabase.from("propostas_oficina").update({ status }).eq("id", id);
  if (error) voltar(volta, { erro: erroBanco(error) });
  voltar(volta, { ok: "Situação atualizada." });
}

export async function apagarProposta(id: string, volta: string) {
  const { supabase } = await exigirAdmin();
  const { error } = await supabase.from("propostas_oficina").delete().eq("id", id);
  if (error) voltar(volta, { erro: erroBanco(error) });
  voltar(volta, { ok: "Proposta apagada." });
}
