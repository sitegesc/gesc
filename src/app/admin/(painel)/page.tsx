import Link from "next/link";

import { Cartao, Titulo } from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin/auth";

export const metadata = { title: "Início" };

export default async function AdminInicio() {
  const { supabase } = await exigirAdmin();

  const contar = (tabela: string, filtro?: [string, string | boolean]) => {
    let q = supabase.from(tabela).select("*", { count: "exact", head: true });
    if (filtro) q = q.eq(filtro[0], filtro[1]);
    return q.then((r) => r.count ?? 0);
  };

  const [inscricoes, propostasNovas, mensagensNaoLidas, semestres] =
    await Promise.all([
      contar("inscricoes"),
      contar("propostas_oficina", ["status", "nova"]),
      contar("mensagens_contato", ["lida", false]),
      supabase
        .from("semestres")
        .select("id, ano, numero, publicado, inscricoes_abertas, propostas_abertas")
        .order("ano")
        .order("numero")
        .then((r) => r.data ?? []),
    ]);

  const cards = [
    { href: "/admin/inscricoes", valor: inscricoes, rotulo: "inscrições recebidas" },
    { href: "/admin/propostas", valor: propostasNovas, rotulo: "propostas novas" },
    { href: "/admin/mensagens", valor: mensagensNaoLidas, rotulo: "mensagens não lidas" },
  ];

  return (
    <>
      <Titulo>Início</Titulo>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm transition-colors hover:border-brand-blue"
          >
            <p className="text-3xl font-bold tabular-nums text-brand-blue">{c.valor}</p>
            <p className="mt-1 text-sm text-zinc-600">{c.rotulo}</p>
          </Link>
        ))}
      </div>

      <Cartao titulo="Semestres">
        {semestres.length === 0 ? (
          <p className="text-sm text-zinc-600">
            Nenhum semestre cadastrado.{" "}
            <Link href="/admin/semestres" className="font-semibold text-brand-blue underline">
              Criar o primeiro (2027/1)
            </Link>
          </p>
        ) : (
          <ul className="divide-y divide-zinc-100 text-sm">
            {semestres.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <Link href={`/admin/semestres/${s.id}`} className="font-semibold text-brand-blue hover:underline">
                  {s.ano}/{s.numero}
                </Link>
                <span className="text-zinc-600">
                  {s.publicado ? "publicado" : "rascunho"} · inscrições{" "}
                  {s.inscricoes_abertas ? "abertas" : "fechadas"} · propostas{" "}
                  {s.propostas_abertas ? "abertas" : "fechadas"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Cartao>
    </>
  );
}
