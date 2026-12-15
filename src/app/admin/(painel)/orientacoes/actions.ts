"use server";

import {
  erroBanco,
  linhas,
  marcado,
  revalidarSite,
  texto,
  textoOuNulo,
  voltar,
} from "@/lib/admin/acoes";
import { exigirAdmin } from "@/lib/admin/auth";

const TIPOS = ["ic", "ic_em", "mestrado", "doutorado"];

function ano(valor: string): number | null {
  if (!valor) return null;
  const n = Number(valor);
  return Number.isInteger(n) && n >= 1990 && n <= 2100 ? n : NaN;
}

export async function salvarOrientacao(id: string | null, formData: FormData) {
  const { supabase } = await exigirAdmin();
  const volta = `/admin/orientacoes/${id ?? "nova"}`;

  const dados = {
    estudantes: linhas(formData, "estudantes"),
    titulo: texto(formData, "titulo"),
    tipo: texto(formData, "tipo"),
    situacao: texto(formData, "situacao") === "concluida" ? "concluida" : "andamento",
    curso: textoOuNulo(formData, "curso"),
    instituicao: textoOuNulo(formData, "instituicao"),
    fomento: texto(formData, "fomento")
      .split(/[,\n]/)
      .map((f) => f.trim())
      .filter(Boolean),
    ano_inicio: ano(texto(formData, "ano_inicio")),
    ano_fim: ano(texto(formData, "ano_fim")),
    orientador: textoOuNulo(formData, "orientador"),
    coorientador: textoOuNulo(formData, "coorientador"),
    ordem: Number(texto(formData, "ordem")) || 0,
    ativo: marcado(formData, "ativo"),
  };

  if (dados.estudantes.length === 0) voltar(volta, { erro: "Informe pelo menos um(a) estudante." });
  if (!dados.titulo) voltar(volta, { erro: "Informe o título do trabalho." });
  if (!TIPOS.includes(dados.tipo)) voltar(volta, { erro: "Tipo inválido." });
  if (Number.isNaN(dados.ano_inicio) || Number.isNaN(dados.ano_fim)) voltar(volta, { erro: "Ano inválido." });
  if (!dados.orientador && !dados.coorientador)
    voltar(volta, { erro: "Informe o orientador ou o coorientador." });

  const { error } = id
    ? await supabase.from("orientacoes").update(dados).eq("id", id)
    : await supabase.from("orientacoes").insert(dados);
  if (error) voltar(volta, { erro: erroBanco(error) });

  revalidarSite();
  voltar("/admin/orientacoes", { ok: "Orientação salva." });
}

export async function apagarOrientacao(id: string) {
  const { supabase } = await exigirAdmin();
  const { error } = await supabase.from("orientacoes").delete().eq("id", id);
  if (error) voltar(`/admin/orientacoes/${id}`, { erro: erroBanco(error) });
  revalidarSite();
  voltar("/admin/orientacoes", { ok: "Orientação apagada." });
}
