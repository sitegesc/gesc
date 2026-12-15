import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { SUPABASE_PUBLIC_KEY, SUPABASE_URL } from "./env";

// Cliente com a sessão do usuário logado (cookies). Usado no /admin: as
// políticas RLS liberam leitura/escrita só para quem está em `admins`.
export async function supabaseSessao() {
  const cookieStore = await cookies();

  return createServerClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(lista) {
        try {
          lista.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Chamado de um Server Component: não dá para gravar cookie
          // aqui; o proxy.ts renova a sessão a cada requisição do /admin.
        }
      },
    },
  });
}
