import "server-only";

import { createHash } from "node:crypto";

import { NextResponse } from "next/server";

import { SUPABASE_SECRET_KEY } from "@/lib/supabase/env";
import { supabaseServico } from "@/lib/supabase/servico";

// Proteções comuns às rotas dos formulários públicos.

const JANELA_MIN = 10;
const MAX_POR_JANELA = 5;
/** Menos que isso entre abrir e enviar o formulário = robô. */
const TEMPO_MINIMO_MS = 2500;

export function erro(mensagem: string, status = 400) {
  return NextResponse.json({ erro: mensagem }, { status });
}

/** IP do visitante → hash (não guardamos o IP em si — LGPD). */
export function hashIp(request: Request): string | null {
  // Na Vercel, x-vercel-forwarded-for e x-real-ip são definidos pela
  // própria plataforma (o visitante não consegue forjar). O
  // x-forwarded-for fica só como reserva para outros ambientes.
  const ip =
    request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "";
  if (!ip) return null;
  const sal = process.env.IP_HASH_SALT || SUPABASE_SECRET_KEY;
  return createHash("sha256").update(`${sal}:${ip}`).digest("hex");
}

/**
 * true = parece robô (campo-armadilha preenchido ou enviado rápido
 * demais). Nesse caso a rota responde "ok" sem gravar nada, para não
 * ensinar o robô a contornar.
 */
export function pareceRobo(dados: { site?: unknown; inicio?: unknown }) {
  if (typeof dados.site === "string" && dados.site.trim() !== "") return true;
  if (typeof dados.inicio === "number" && Date.now() - dados.inicio < TEMPO_MINIMO_MS)
    return true;
  return false;
}

/** true = passou do limite de envios recentes desse IP nessa tabela. */
export async function excedeuLimite(
  tabela: "inscricoes" | "propostas_oficina" | "mensagens_contato",
  ipHash: string | null,
): Promise<boolean> {
  if (!ipHash) return false;
  const desde = new Date(Date.now() - JANELA_MIN * 60_000).toISOString();
  const { count, error } = await supabaseServico()
    .from(tabela)
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", desde);
  if (error) {
    console.error(`[limite] ${tabela}: ${error.message}`);
    return false;
  }
  return (count ?? 0) >= MAX_POR_JANELA;
}

export async function lerJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
