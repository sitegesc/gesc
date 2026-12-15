"use server";

import { texto, voltar } from "@/lib/admin/acoes";
import { exigirAdmin } from "@/lib/admin/auth";
import { supabaseAdminConfigurado } from "@/lib/supabase/env";
import { supabaseServico } from "@/lib/supabase/servico";

const VOLTA = "/admin/usuarios";

async function acharUsuario(email: string) {
  const db = supabaseServico();
  for (let page = 1; page <= 20; page += 1) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: 200 });
    if (error) return null;
    const u = data.users.find((x) => x.email?.toLowerCase() === email);
    if (u) return u;
    if (data.users.length < 200) return null;
  }
  return null;
}

export async function adicionarAdmin(formData: FormData) {
  await exigirAdmin();
  if (!supabaseAdminConfigurado) voltar(VOLTA, { erro: "Chave secreta do Supabase não configurada." });

  const email = texto(formData, "email").toLowerCase();
  const senha = String(formData.get("senha") ?? "");
  if (!/^\S+@\S+\.\S+$/.test(email)) voltar(VOLTA, { erro: "E-mail inválido." });

  const db = supabaseServico();
  let usuario = await acharUsuario(email);

  if (!usuario) {
    if (senha.length < 10) voltar(VOLTA, { erro: "Senha provisória precisa ter pelo menos 10 caracteres." });
    const { data, error } = await db.auth.admin.createUser({
      email,
      password: senha,
      email_confirm: true,
    });
    if (error || !data.user) voltar(VOLTA, { erro: `Não foi possível criar a conta: ${error?.message ?? "erro"}` });
    usuario = data.user;
  }

  const { error } = await db
    .from("admins")
    .upsert({ user_id: usuario.id, email }, { onConflict: "user_id" });
  if (error) voltar(VOLTA, { erro: "Não foi possível dar acesso." });

  voltar(VOLTA, {
    ok: `${email} agora é administrador(a). Passe a senha provisória por um canal seguro e peça para trocar em “Minha conta”.`,
  });
}

export async function removerAdmin(userId: string) {
  const { user } = await exigirAdmin();
  if (userId === user.id) voltar(VOLTA, { erro: "Você não pode remover o próprio acesso." });

  const db = supabaseServico();
  const { data: alvo } = await db.from("admins").select("user_id").eq("user_id", userId).maybeSingle();
  if (!alvo) voltar(VOLTA, { erro: "Essa conta não é de administrador." });

  const { count } = await db.from("admins").select("user_id", { count: "exact", head: true });
  if ((count ?? 0) <= 1) voltar(VOLTA, { erro: "Precisa sobrar pelo menos um administrador." });

  // Apaga a conta de login inteira (a linha em `admins` cai junto).
  const { error } = await db.auth.admin.deleteUser(userId);
  if (error) voltar(VOLTA, { erro: "Não foi possível remover." });
  voltar(VOLTA, { ok: "Acesso removido." });
}
