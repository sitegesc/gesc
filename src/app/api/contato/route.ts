import { NextResponse } from "next/server";

import { esquemaContato } from "@/lib/forms/esquemas";
import {
  erro,
  excedeuLimite,
  hashIp,
  lerJson,
  pareceRobo,
} from "@/lib/forms/protecao";
import { supabaseAdminConfigurado } from "@/lib/supabase/env";
import { supabaseServico } from "@/lib/supabase/servico";

// POST /api/contato — mensagens do formulário da página /contato.

export async function POST(request: Request) {
  const parse = esquemaContato.safeParse(await lerJson(request));
  if (!parse.success) {
    return erro("Confira os campos do formulário e tente de novo.");
  }
  const d = parse.data;

  if (pareceRobo(d)) return NextResponse.json({ ok: true });
  if (!supabaseAdminConfigurado) {
    return erro("O formulário está temporariamente indisponível.", 503);
  }

  const ipHash = hashIp(request);
  if (await excedeuLimite("mensagens_contato", ipHash)) {
    return erro("Muitos envios seguidos. Aguarde alguns minutos.", 429);
  }

  const { error } = await supabaseServico().from("mensagens_contato").insert({
    nome: d.nome,
    email: d.email,
    instituicao: d.instituicao,
    area: d.area,
    mensagem: d.mensagem,
    ip_hash: ipHash,
  });
  if (error) {
    console.error(`[contato] gravar: ${error.message}`);
    return erro("Não foi possível enviar agora. Tente de novo.", 500);
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
