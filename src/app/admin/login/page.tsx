import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Aviso, Campo, Entrada, botaoPrimario } from "@/components/admin/ui";
import { BotaoSalvar } from "@/components/admin/BotaoConfirmar";
import { supabaseConfigurado } from "@/lib/supabase/env";
import { supabaseSessao } from "@/lib/supabase/sessao";

import { entrar, sair } from "../actions";

export const metadata = { title: "Entrar" };

const ERROS: Record<string, string> = {
  campos: "Preencha e-mail e senha.",
  credenciais: "E-mail ou senha incorretos.",
  config: "O Supabase não está configurado neste ambiente (variáveis de ambiente).",
  "sem-acesso": "Esta conta não tem acesso ao painel. Peça para um administrador liberar.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const busca = await searchParams;
  const erro = typeof busca.erro === "string" ? ERROS[busca.erro] : undefined;

  let logadoSemAcesso = false;
  if (supabaseConfigurado) {
    const supabase = await supabaseSessao();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const { data: admin } = await supabase
        .from("admins")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();
      if (admin) redirect("/admin");
      logadoSemAcesso = true;
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <div className="relative h-12 w-[140px] rounded-md bg-brand-blue">
            <Image src="/logo_header.webp" alt="GESC" fill className="object-contain p-1.5" />
          </div>
          <h1 className="text-lg font-semibold text-zinc-900">Painel administrativo</h1>
        </div>

        {erro && <Aviso tipo="erro">{erro}</Aviso>}

        {logadoSemAcesso ? (
          <form action={sair} className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
            <p className="mb-4 text-sm text-zinc-700">
              Você entrou com uma conta que não é administradora.
            </p>
            <button type="submit" className={`${botaoPrimario} w-full`}>
              Sair e entrar com outra conta
            </button>
          </form>
        ) : (
          <form
            action={entrar}
            className="flex flex-col gap-4 rounded-lg border border-zinc-200 bg-white p-6 shadow-sm"
          >
            <Campo rotulo="E-mail">
              <Entrada name="email" type="email" autoComplete="username" required />
            </Campo>
            <Campo rotulo="Senha">
              <Entrada name="senha" type="password" autoComplete="current-password" required />
            </Campo>
            <BotaoSalvar className={`${botaoPrimario} w-full`} pendente="Entrando…">
              Entrar
            </BotaoSalvar>
          </form>
        )}

        <p className="mt-6 text-center text-sm">
          <Link href="/" className="text-zinc-500 hover:text-brand-blue">
            ← Voltar ao site
          </Link>
        </p>
      </div>
    </main>
  );
}
