import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

export type InscricaoLista = {
  id: string;
  semestre_id: string;
  aluno_nome: string;
  idade: number;
  turma: number;
  responsavel_nome: string;
  telefone: string;
  created_at: string;
  inscricoes_oficinas: {
    oficina_id: string | null;
    oficina_titulo: string;
    dias_semana: number[];
  }[];
};

/** Inscrições de um semestre, opcionalmente só as de uma oficina. */
export async function buscarInscricoes(
  supabase: SupabaseClient,
  semestreId: string,
  oficinaId?: string,
): Promise<InscricaoLista[]> {
  let ids: string[] | null = null;
  if (oficinaId) {
    const { data } = await supabase
      .from("inscricoes_oficinas")
      .select("inscricao_id")
      .eq("oficina_id", oficinaId);
    ids = (data ?? []).map((r) => r.inscricao_id as string);
    if (ids.length === 0) return [];
  }

  let q = supabase
    .from("inscricoes")
    .select(
      "id, semestre_id, aluno_nome, idade, turma, responsavel_nome, telefone, created_at, inscricoes_oficinas (oficina_id, oficina_titulo, dias_semana)",
    )
    .eq("semestre_id", semestreId)
    .order("created_at", { ascending: false });
  if (ids) q = q.in("id", ids);

  const { data, error } = await q;
  if (error) console.error(`[admin] inscrições: ${error.message}`);
  return (data ?? []) as InscricaoLista[];
}
