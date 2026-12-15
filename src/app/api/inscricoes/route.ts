import { NextResponse } from "next/server";

import { esquemaInscricao } from "@/lib/forms/esquemas";
import {
  erro,
  excedeuLimite,
  hashIp,
  lerJson,
  pareceRobo,
} from "@/lib/forms/protecao";
import { supabaseAdminConfigurado } from "@/lib/supabase/env";
import { supabaseServico } from "@/lib/supabase/servico";

// POST /api/inscricoes — pais/responsáveis inscrevendo a criança nas
// oficinas de um semestre com inscrições abertas.

export async function POST(request: Request) {
  const corpo = await lerJson(request);
  const parse = esquemaInscricao.safeParse(corpo);
  if (!parse.success) {
    return erro("Confira os campos do formulário e tente de novo.");
  }
  const d = parse.data;

  if (pareceRobo(d)) return NextResponse.json({ ok: true });
  if (!supabaseAdminConfigurado) {
    return erro("As inscrições estão temporariamente indisponíveis.", 503);
  }

  const ipHash = hashIp(request);
  if (await excedeuLimite("inscricoes", ipHash)) {
    return erro("Muitos envios seguidos. Aguarde alguns minutos.", 429);
  }

  const db = supabaseServico();

  const { data: semestre } = await db
    .from("semestres")
    .select("id, publicado, inscricoes_abertas")
    .eq("id", d.semestreId)
    .maybeSingle();
  if (!semestre?.publicado || !semestre.inscricoes_abertas) {
    return erro("As inscrições para este semestre estão encerradas.", 409);
  }

  const ids = [...new Set(d.oficinas.map((o) => o.id))];
  const { data: oficinas, error: erroOficinas } = await db
    .from("oficinas")
    .select("id, titulo, dias_semana, por_idade")
    .eq("semestre_id", semestre.id)
    .eq("ativa", true)
    .in("id", ids);
  if (erroOficinas) {
    console.error(`[inscricoes] oficinas: ${erroOficinas.message}`);
    return erro("Não foi possível registrar agora. Tente de novo.", 500);
  }
  if (!oficinas || oficinas.length !== ids.length) {
    return erro("Uma das oficinas escolhidas não está mais disponível. Recarregue a página.", 409);
  }

  const turma = d.idade <= 9 ? 1 : 2;

  const escolhidas = [];
  for (const id of ids) {
    const oficina = oficinas.find((o) => o.id === id)!;
    const dias = [
      ...new Set(d.oficinas.find((o) => o.id === id)!.dias),
    ].sort();
    if (!dias.every((dia) => (oficina.dias_semana as number[]).includes(dia))) {
      return erro(`Dia inválido para a oficina "${oficina.titulo}".`);
    }
    escolhidas.push({
      oficina_id: oficina.id,
      titulo: oficina.por_idade
        ? `${oficina.titulo} - Turma ${turma}`
        : oficina.titulo,
      dias,
    });
  }

  const { error } = await db.rpc("registrar_inscricao", {
    p_semestre_id: semestre.id,
    p_aluno_nome: d.alunoNome,
    p_idade: d.idade,
    p_turma: turma,
    p_responsavel_nome: d.responsavelNome,
    p_telefone: d.telefone,
    p_ip_hash: ipHash,
    p_oficinas: escolhidas,
  });
  if (error) {
    console.error(`[inscricoes] gravar: ${error.message}`);
    return erro("Não foi possível registrar agora. Tente de novo.", 500);
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
