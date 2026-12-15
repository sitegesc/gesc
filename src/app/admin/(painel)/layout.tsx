import Link from "next/link";

import { NavAdmin } from "@/components/admin/NavAdmin";
import { exigirAdmin } from "@/lib/admin/auth";

import { sair } from "../actions";

// Todas as páginas do painel passam por aqui: sem admin, volta ao login.
export default async function PainelLayout({ children }: LayoutProps<"/admin">) {
  const { user } = await exigirAdmin();

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="border-b border-zinc-200 bg-brand-blue text-white md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 md:border-b-0">
        <div className="flex items-center justify-between px-5 py-4 md:block">
          <Link href="/admin" className="text-lg font-bold tracking-tight">
            GESC <span className="font-normal text-white/70">admin</span>
          </Link>
          <Link
            href="/"
            className="text-xs text-white/70 hover:text-white md:mt-1 md:block"
          >
            Ver site →
          </Link>
        </div>
        <NavAdmin />
        <div className="hidden border-t border-white/15 px-5 py-4 text-xs text-white/70 md:block">
          <p className="truncate" title={user.email}>
            {user.email}
          </p>
          <div className="mt-2 flex gap-3">
            <Link href="/admin/conta" className="hover:text-white">
              Minha conta
            </Link>
            <form action={sair}>
              <button type="submit" className="hover:text-white">
                Sair
              </button>
            </form>
          </div>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8">
        <div className="mx-auto max-w-[1100px]">{children}</div>
      </main>
    </div>
  );
}
