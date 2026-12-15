"use server";

import {
  erroBanco,
  linhas,
  marcado,
  revalidarSite,
  slugify,
  texto,
  textoOuNulo,
  voltar,
} from "@/lib/admin/acoes";
import { exigirAdmin } from "@/lib/admin/auth";

export async function salvarPublicacao(slugAtual: string | null, formData: FormData) {
  const { supabase } = await exigirAdmin();
  const volta = `/admin/publicacoes/${slugAtual ?? "nova"}`;

  const titulo = texto(formData, "titulo");
  const tipo = texto(formData, "tipo");
  const data = textoOuNulo(formData, "data");
  const ano = Number(texto(formData, "ano")) || (data ? Number(data.slice(0, 4)) : NaN);

  const dados = {
    slug: slugify(texto(formData, "slug") || titulo),
    tipo,
    titulo,
    autores: linhas(formData, "autores"),
    autor_info: textoOuNulo(formData, "autor_info"),
    ano,
    data,
    categoria: texto(formData, "categoria"),
    areas: linhas(formData, "areas"),
    resumo: texto(formData, "resumo"),
    conteudo: textoOuNulo(formData, "conteudo"),
    veiculo: textoOuNulo(formData, "veiculo"),
    local: textoOuNulo(formData, "local"),
    doi: textoOuNulo(formData, "doi"),
    publicado: marcado(formData, "publicado"),
  };

  if (!titulo) voltar(volta, { erro: "Informe o título." });
  if (tipo !== "post" && tipo !== "publicacao") voltar(volta, { erro: "Tipo inválido." });
  if (!dados.slug) voltar(volta, { erro: "Identificador inválido." });
  if (!Number.isInteger(ano) || ano < 1900 || ano > 2100) voltar(volta, { erro: "Informe o ano." });
  if (!dados.categoria) voltar(volta, { erro: "Informe a categoria." });
  if (!dados.resumo) voltar(volta, { erro: "Informe o resumo." });
  if (dados.autores.length === 0) voltar(volta, { erro: "Informe pelo menos um autor." });

  const { error } = slugAtual
    ? await supabase.from("publicacoes").update(dados).eq("slug", slugAtual)
    : await supabase.from("publicacoes").insert(dados);
  if (error) voltar(volta, { erro: erroBanco(error) });

  revalidarSite();
  voltar("/admin/publicacoes", { ok: `“${titulo}” salva.` });
}

export async function apagarPublicacao(slug: string) {
  const { supabase } = await exigirAdmin();
  const { error } = await supabase.from("publicacoes").delete().eq("slug", slug);
  if (error) voltar(`/admin/publicacoes/${slug}`, { erro: erroBanco(error) });
  revalidarSite();
  voltar("/admin/publicacoes", { ok: "Publicação apagada." });
}
