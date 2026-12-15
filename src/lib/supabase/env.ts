import "server-only";

// Variáveis do Supabase. Aceita os nomes novos (publishable/secret) e os
// antigos (anon/service_role). Sem elas o site funciona só com o
// conteúdo fixo: listas do banco vêm vazias e os formulários avisam que
// estão fora do ar (útil no CI, que roda sem segredos).

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";

export const SUPABASE_PUBLIC_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  "";

export const SUPABASE_SECRET_KEY =
  process.env.SUPABASE_SECRET_KEY ??
  process.env.SUPABASE_SERVICE_ROLE_KEY ??
  "";

export const supabaseConfigurado = Boolean(SUPABASE_URL && SUPABASE_PUBLIC_KEY);
export const supabaseAdminConfigurado = Boolean(
  SUPABASE_URL && SUPABASE_SECRET_KEY,
);
