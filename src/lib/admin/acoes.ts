import "server-only";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

/** Volta para `caminho` com uma mensagem (?ok= ou ?erro=) para o aviso. */
export function voltar(
  caminho: string,
  mensagem: { ok: string } | { erro: string },
): never {
  // O caminho pode vir de argumento de server action: só aceita /admin.
  if (!caminho.startsWith("/admin") || caminho.startsWith("//")) caminho = "/admin";
  const [chave, texto] = "ok" in mensagem ? ["ok", mensagem.ok] : ["erro", mensagem.erro];
  const sep = caminho.includes("?") ? "&" : "?";
  redirect(`${caminho}${sep}${chave}=${encodeURIComponent(texto)}`);
}

/** Conteúdo público mudou: refaz as páginas do site na próxima visita. */
export function revalidarSite() {
  revalidatePath("/", "layout");
}

export function texto(formData: FormData, campo: string): string {
  return String(formData.get(campo) ?? "").trim();
}

export function textoOuNulo(formData: FormData, campo: string): string | null {
  return texto(formData, campo) || null;
}

export function marcado(formData: FormData, campo: string): boolean {
  return formData.get(campo) === "on";
}

/** Textarea → lista (uma linha por item; linhas vazias ignoradas). */
export function linhas(formData: FormData, campo: string): string[] {
  return texto(formData, campo)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
}

/** Textarea → parágrafos (separados por linha em branco). */
export function paragrafos(formData: FormData, campo: string): string[] {
  return texto(formData, campo)
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.replace(/\s*\r?\n\s*/g, " ").trim())
    .filter(Boolean);
}

/** "Cálculo Básico!" → "calculo-basico" */
export function slugify(valor: string): string {
  return valor
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Mensagem amigável para erros comuns do Postgres. */
export function erroBanco(error: { code?: string; message: string }): string {
  if (error.code === "23505") return "Já existe um registro com esse identificador.";
  if (error.code === "23514") return "Algum valor está fora do permitido. Confira os campos.";
  if (error.code === "23503") return "Esse item está em uso e não pode ser apagado.";
  if (error.code === "42501") return "Sem permissão para essa ação.";
  console.error(`[admin] ${error.code ?? ""} ${error.message}`);
  return "Não foi possível salvar. Tente de novo.";
}
