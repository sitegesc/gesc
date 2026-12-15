"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITENS = [
  { href: "/admin", rotulo: "Início" },
  { href: "/admin/semestres", rotulo: "Semestres e oficinas" },
  { href: "/admin/inscricoes", rotulo: "Inscrições" },
  { href: "/admin/propostas", rotulo: "Propostas de oficina" },
  { href: "/admin/mensagens", rotulo: "Mensagens" },
  { href: "/admin/publicacoes", rotulo: "Publicações" },
  { href: "/admin/equipe", rotulo: "Equipe" },
  { href: "/admin/orientacoes", rotulo: "Orientações" },
  { href: "/admin/usuarios", rotulo: "Administradores" },
  { href: "/admin/conta", rotulo: "Minha conta", soCelular: true },
];

export function NavAdmin() {
  const atual = usePathname();

  return (
    <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:overflow-visible md:pb-4">
      {ITENS.map((item) => {
        const ativo =
          item.href === "/admin" ? atual === "/admin" : atual.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={ativo ? "page" : undefined}
            className={`shrink-0 rounded-md px-3 py-2 text-sm transition-colors ${
              item.soCelular ? "md:hidden" : ""
            } ${ativo ? "bg-white/15 font-semibold" : "text-white/80 hover:bg-white/10 hover:text-white"}`}
          >
            {item.rotulo}
          </Link>
        );
      })}
    </nav>
  );
}
