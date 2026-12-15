"use server";

import { erroBanco, voltar } from "@/lib/admin/acoes";
import { exigirAdmin } from "@/lib/admin/auth";

export async function marcarLida(id: string, lida: boolean, volta: string) {
  const { supabase } = await exigirAdmin();
  const { error } = await supabase.from("mensagens_contato").update({ lida }).eq("id", id);
  if (error) voltar(volta, { erro: erroBanco(error) });
  voltar(volta, { ok: lida ? "Marcada como lida." : "Marcada como não lida." });
}

export async function apagarMensagem(id: string, volta: string) {
  const { supabase } = await exigirAdmin();
  const { error } = await supabase.from("mensagens_contato").delete().eq("id", id);
  if (error) voltar(volta, { erro: erroBanco(error) });
  voltar(volta, { ok: "Mensagem apagada." });
}
