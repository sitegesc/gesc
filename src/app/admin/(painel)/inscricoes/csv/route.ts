import { NextResponse, type NextRequest } from "next/server";

import { WEEKDAY_LABELS } from "@/data/oficinas";
import { exigirAdmin } from "@/lib/admin/auth";
import { buscarInscricoes } from "@/lib/admin/inscricoes";

// Planilha (CSV, separador ";" para abrir direto no Excel em pt-BR).

function celula(valor: string | number): string {
  let s = String(valor);
  // Evita injeção de fórmula ao abrir no Excel/Sheets.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(request: NextRequest) {
  const { supabase } = await exigirAdmin();
  const semestre = request.nextUrl.searchParams.get("semestre");
  const oficina = request.nextUrl.searchParams.get("oficina") || undefined;
  if (!semestre || !/^\d{4}-[12]$/.test(semestre)) {
    return NextResponse.json({ erro: "Semestre inválido" }, { status: 400 });
  }

  const inscricoes = await buscarInscricoes(supabase, semestre, oficina);

  const linhas = [
    ["Recebida em", "Aluno", "Idade", "Turma", "Responsável", "Telefone", "Oficina", "Dias possíveis"],
  ];
  for (const i of inscricoes) {
    for (const o of i.inscricoes_oficinas) {
      linhas.push([
        new Date(i.created_at).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" }),
        i.aluno_nome,
        String(i.idade),
        String(i.turma),
        i.responsavel_nome,
        i.telefone,
        o.oficina_titulo,
        o.dias_semana.map((d) => WEEKDAY_LABELS[d]).join(", "),
      ]);
    }
  }

  const csv = "﻿" + linhas.map((l) => l.map(celula).join(";")).join("\r\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="inscricoes-${semestre}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
