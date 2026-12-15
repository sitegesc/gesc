"use server";

import { redirect } from "next/navigation";

import { ANO_INICIAL } from "@/data/oficinas";
import {
  erroBanco,
  marcado,
  paragrafos,
  revalidarSite,
  slugify,
  texto,
  textoOuNulo,
  voltar,
} from "@/lib/admin/acoes";
import { exigirAdmin } from "@/lib/admin/auth";

const DATA = /^\d{4}-\d{2}-\d{2}$/;

// ---------------------------------------------------------------- semestres

export async function criarSemestre(formData: FormData) {
  const { supabase } = await exigirAdmin();

  const ano = Number(texto(formData, "ano"));
  const numero = Number(texto(formData, "numero"));
  const dataInicio = texto(formData, "data_inicio");

  if (!Number.isInteger(ano) || ano < ANO_INICIAL || ano > 2100)
    voltar("/admin/semestres", { erro: `O ano precisa ser ${ANO_INICIAL} ou depois.` });
  if (numero !== 1 && numero !== 2)
    voltar("/admin/semestres", { erro: "Semestre precisa ser 1 ou 2." });
  if (!DATA.test(dataInicio))
    voltar("/admin/semestres", { erro: "Informe a data de início." });

  const { error } = await supabase.from("semestres").insert({
    ano,
    numero,
    data_inicio: dataInicio,
    sala: texto(formData, "sala"),
  });
  if (error) {
    voltar("/admin/semestres", {
      erro: error.code === "23505" ? `O semestre ${ano}/${numero} já existe.` : erroBanco(error),
    });
  }

  redirect(`/admin/semestres/${ano}-${numero}?ok=${encodeURIComponent("Semestre criado.")}`);
}

export async function salvarSemestre(id: string, formData: FormData) {
  const { supabase } = await exigirAdmin();
  const volta = `/admin/semestres/${id}`;

  const dataInicio = texto(formData, "data_inicio");
  if (!DATA.test(dataInicio)) voltar(volta, { erro: "Informe a data de início." });

  const { error } = await supabase
    .from("semestres")
    .update({
      data_inicio: dataInicio,
      sala: texto(formData, "sala"),
      publicado: marcado(formData, "publicado"),
      inscricoes_abertas: marcado(formData, "inscricoes_abertas"),
      propostas_abertas: marcado(formData, "propostas_abertas"),
    })
    .eq("id", id);
  if (error) voltar(volta, { erro: erroBanco(error) });

  revalidarSite();
  voltar(volta, { ok: "Semestre salvo." });
}

export async function apagarSemestre(id: string) {
  const { supabase } = await exigirAdmin();

  const { error } = await supabase.from("semestres").delete().eq("id", id);
  if (error) {
    voltar(`/admin/semestres/${id}`, {
      erro:
        error.code === "23503"
          ? "Este semestre já tem inscrições. Apague as inscrições antes (ou só despublique o semestre)."
          : erroBanco(error),
    });
  }

  revalidarSite();
  voltar("/admin/semestres", { ok: "Semestre apagado." });
}

/** Copia as oficinas de outro semestre (como inativas, para revisar). */
export async function copiarOficinas(destinoId: string, formData: FormData) {
  const { supabase } = await exigirAdmin();
  const volta = `/admin/semestres/${destinoId}`;
  const origemId = texto(formData, "origem");
  if (!origemId || origemId === destinoId) voltar(volta, { erro: "Escolha o semestre de origem." });

  const [{ data: origem }, { data: existentes }] = await Promise.all([
    supabase.from("oficinas").select("*").eq("semestre_id", origemId),
    supabase.from("oficinas").select("slug").eq("semestre_id", destinoId),
  ]);
  const jaTem = new Set((existentes ?? []).map((o) => o.slug));
  const novas = (origem ?? [])
    .filter((o) => !jaTem.has(o.slug))
    .map((o) => ({
      semestre_id: destinoId,
      slug: o.slug,
      titulo: o.titulo,
      titulo_curto: o.titulo_curto,
      descricao: o.descricao,
      dias_semana: o.dias_semana,
      horario: o.horario,
      duracao_min: o.duracao_min,
      encontros: o.encontros,
      cor: o.cor,
      sala: o.sala,
      data_inicio: null,
      por_idade: o.por_idade,
      descricao_ate9: o.descricao_ate9,
      descricao_10mais: o.descricao_10mais,
      ordem: o.ordem,
      ativa: false,
    }));

  if (novas.length === 0) voltar(volta, { erro: "Nada para copiar (vazio ou já copiado)." });

  const { error } = await supabase.from("oficinas").insert(novas);
  if (error) voltar(volta, { erro: erroBanco(error) });

  revalidarSite();
  voltar(volta, {
    ok: `${novas.length} oficina(s) copiada(s) como inativas. Revise e ative cada uma.`,
  });
}

// ---------------------------------------------------------------- oficinas

function lerOficina(formData: FormData) {
  const titulo = texto(formData, "titulo");
  const dias = formData
    .getAll("dias_semana")
    .map(Number)
    .filter((n) => Number.isInteger(n) && n >= 0 && n <= 6);
  const porIdade = marcado(formData, "por_idade");
  const ate9 = paragrafos(formData, "descricao_ate9");
  const dez = paragrafos(formData, "descricao_10mais");

  return {
    slug: slugify(texto(formData, "slug") || titulo),
    titulo,
    titulo_curto: texto(formData, "titulo_curto") || titulo,
    descricao: paragrafos(formData, "descricao"),
    dias_semana: [...new Set(dias)].sort(),
    horario: texto(formData, "horario"),
    duracao_min: Number(texto(formData, "duracao_min")),
    encontros: Number(texto(formData, "encontros")),
    cor: texto(formData, "cor") || "#1b5fb0",
    sala: textoOuNulo(formData, "sala"),
    data_inicio: textoOuNulo(formData, "data_inicio"),
    por_idade: porIdade,
    descricao_ate9: porIdade && ate9.length ? ate9 : null,
    descricao_10mais: porIdade && dez.length ? dez : null,
    ordem: Number(texto(formData, "ordem")) || 0,
    ativa: marcado(formData, "ativa"),
  };
}

function validarOficina(o: ReturnType<typeof lerOficina>): string | null {
  if (!o.titulo) return "Informe o nome da oficina.";
  if (!o.slug) return "Identificador inválido.";
  if (o.dias_semana.length === 0) return "Marque pelo menos um dia possível.";
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(o.horario)) return "Horário inválido.";
  if (!(o.duracao_min >= 15 && o.duracao_min <= 600)) return "Duração deve ficar entre 15 e 600 minutos.";
  if (!(Number.isInteger(o.encontros) && o.encontros >= 1 && o.encontros <= 60))
    return "Quantidade de encontros deve ficar entre 1 e 60.";
  if (o.data_inicio && !DATA.test(o.data_inicio)) return "Data de início inválida.";
  return null;
}

export async function salvarOficina(
  semestreId: string,
  oficinaId: string | null,
  formData: FormData,
) {
  const { supabase } = await exigirAdmin();
  const dados = lerOficina(formData);
  const volta = `/admin/semestres/${semestreId}/oficinas/${oficinaId ?? "nova"}`;

  const problema = validarOficina(dados);
  if (problema) voltar(volta, { erro: problema });

  const { error } = oficinaId
    ? await supabase.from("oficinas").update(dados).eq("id", oficinaId)
    : await supabase.from("oficinas").insert({ ...dados, semestre_id: semestreId });
  if (error) voltar(volta, { erro: erroBanco(error) });

  revalidarSite();
  voltar(`/admin/semestres/${semestreId}`, { ok: `Oficina “${dados.titulo}” salva.` });
}

export async function apagarOficina(semestreId: string, oficinaId: string) {
  const { supabase } = await exigirAdmin();

  const { error } = await supabase.from("oficinas").delete().eq("id", oficinaId);
  if (error) {
    voltar(`/admin/semestres/${semestreId}/oficinas/${oficinaId}`, { erro: erroBanco(error) });
  }

  revalidarSite();
  voltar(`/admin/semestres/${semestreId}`, {
    ok: "Oficina apagada. As inscrições já feitas nela foram mantidas.",
  });
}
