"use server";

import { erroBanco, marcado, revalidarSite, texto, voltar } from "@/lib/admin/acoes";
import { exigirAdmin } from "@/lib/admin/auth";

const VOLTA = "/admin/equipe";
type Tabela = "bolsistas" | "colaboradores";

function ler(tabela: Tabela, formData: FormData): Record<string, string | number | boolean> {
  const comum = {
    nome: texto(formData, "nome"),
    ordem: Number(texto(formData, "ordem")) || 0,
    ativo: marcado(formData, "ativo"),
  };
  return tabela === "bolsistas"
    ? { ...comum, papel: texto(formData, "papel"), linha: texto(formData, "linha") }
    : { ...comum, instituicao: texto(formData, "instituicao"), area: texto(formData, "area") };
}

export async function salvarMembro(tabela: Tabela, id: string | null, formData: FormData) {
  if (tabela !== "bolsistas" && tabela !== "colaboradores") voltar(VOLTA, { erro: "Tabela inválida." });
  const { supabase } = await exigirAdmin();
  const dados = ler(tabela, formData);
  if (!dados.nome) voltar(VOLTA, { erro: "Informe o nome." });
  if (tabela === "bolsistas" && !dados.papel)
    voltar(VOLTA, { erro: "Informe o papel do bolsista." });

  const { error } = id
    ? await supabase.from(tabela).update(dados).eq("id", id)
    : await supabase.from(tabela).insert(dados);
  if (error) voltar(VOLTA, { erro: erroBanco(error) });

  revalidarSite();
  voltar(VOLTA, { ok: `${dados.nome} salvo(a).` });
}

export async function apagarMembro(tabela: Tabela, id: string) {
  if (tabela !== "bolsistas" && tabela !== "colaboradores") voltar(VOLTA, { erro: "Tabela inválida." });
  const { supabase } = await exigirAdmin();
  const { error } = await supabase.from(tabela).delete().eq("id", id);
  if (error) voltar(VOLTA, { erro: erroBanco(error) });
  revalidarSite();
  voltar(VOLTA, { ok: "Removido(a)." });
}
