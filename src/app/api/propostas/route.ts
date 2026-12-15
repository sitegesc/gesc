import { NextResponse } from "next/server";

import { esquemaProposta } from "@/lib/forms/esquemas";
import {
  erro,
  excedeuLimite,
  hashIp,
  lerJson,
  pareceRobo,
} from "@/lib/forms/protecao";
import { supabaseAdminConfigurado } from "@/lib/supabase/env";
import { supabaseServico } from "@/lib/supabase/servico";

// POST /api/propostas — professores/alunos que querem APLICAR uma oficina.

export async function POST(request: Request) {
  const parse = esquemaProposta.safeParse(await lerJson(request));
  if (!parse.success) {
    return erro("Confira os campos do formulário e tente de novo.");
  }
  const d = parse.data;

  if (pareceRobo(d)) return NextResponse.json({ ok: true });
  if (!supabaseAdminConfigurado) {
    return erro("O envio de propostas está temporariamente indisponível.", 503);
  }

  const ipHash = hashIp(request);
  if (await excedeuLimite("propostas_oficina", ipHash)) {
    return erro("Muitos envios seguidos. Aguarde alguns minutos.", 429);
  }

  const db = supabaseServico();

  if (d.semestreId) {
    const { data: semestre } = await db
      .from("semestres")
      .select("publicado, propostas_abertas")
      .eq("id", d.semestreId)
      .maybeSingle();
    if (!semestre?.publicado || !semestre.propostas_abertas) {
      return erro("As propostas para este semestre estão encerradas.", 409);
    }
  }

  const { error } = await db.from("propostas_oficina").insert({
    semestre_id: d.semestreId ?? null,
    aluno_unicamp: d.alunoUnicamp,
    ra: d.alunoUnicamp ? d.ra : null,
    nome: d.nome,
    email: d.email,
    whatsapp: d.whatsapp,
    oficina_nome: d.oficinaNome,
    descricao: d.descricao,
    dias: d.dias,
    horario: d.horario,
    duracao_horas: d.duracaoHoras,
    total_oficinas: d.totalOficinas,
    ip_hash: ipHash,
  });
  if (error) {
    console.error(`[propostas] gravar: ${error.message}`);
    return erro("Não foi possível registrar agora. Tente de novo.", 500);
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
