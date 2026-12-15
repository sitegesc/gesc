// Cria (ou promove) o primeiro administrador do painel /admin.
//
// Uso (na raiz do projeto, com o .env.local preenchido):
//   node --env-file=.env.local scripts/criar-admin.mjs email@exemplo.com
//
// Se a conta ainda não existe, é criada com uma senha provisória aleatória,
// mostrada uma única vez no terminal — troque em /admin/conta ao entrar.
// Os próximos admins podem ser adicionados pelo próprio painel.

import { randomBytes } from "node:crypto";

import { createClient } from "@supabase/supabase-js";

const email = process.argv[2]?.trim().toLowerCase();
if (!email || !email.includes("@")) {
  console.error("Uso: node --env-file=.env.local scripts/criar-admin.mjs email@exemplo.com");
  process.exit(1);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const chave = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !chave) {
  console.error("Faltam NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SECRET_KEY no ambiente.");
  process.exit(1);
}

const db = createClient(url, chave, { auth: { persistSession: false } });

let usuario = null;
for (let page = 1; !usuario; page += 1) {
  const { data, error } = await db.auth.admin.listUsers({ page, perPage: 200 });
  if (error) throw error;
  usuario = data.users.find((u) => u.email?.toLowerCase() === email) ?? null;
  if (data.users.length < 200) break;
}

let senha = null;
if (!usuario) {
  senha = randomBytes(12).toString("base64url");
  const { data, error } = await db.auth.admin.createUser({
    email,
    password: senha,
    email_confirm: true,
  });
  if (error) throw error;
  usuario = data.user;
}

const { error } = await db
  .from("admins")
  .upsert({ user_id: usuario.id, email }, { onConflict: "user_id" });
if (error) throw error;

console.log(`✔ ${email} é administrador(a).`);
if (senha) console.log(`  Senha provisória: ${senha}  (troque em /admin/conta)`);
