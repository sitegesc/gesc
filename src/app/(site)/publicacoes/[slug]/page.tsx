import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { formatarData } from "@/data/publicacoes";
import { getPublicacao, getPublicacoes } from "@/lib/data/publico";

type Params = { slug: string };

// Publicações novas (criadas no admin depois do deploy) são geradas na
// primeira visita; o cache se renova a cada 5 min ou quando o admin salva.
export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams(): Promise<Params[]> {
  return (await getPublicacoes()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await getPublicacao(slug);
  if (!item) return { title: "Publicação não encontrada" };
  return { title: item.titulo, description: item.resumo };
}

export default async function PublicacaoPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const item = await getPublicacao(slug);
  if (!item) notFound();

  const relacionados = (await getPublicacoes()).filter(
    (p) => p.slug !== item.slug && p.areas.some((a) => item.areas.includes(a)),
  ).slice(0, 3);

  return (
    <main className="flex-1 font-[family-name:'Segoe_UI',Tahoma,Geneva,Verdana,sans-serif]">
      <article className="mx-auto max-w-[760px] px-5 py-12 sm:py-16">
        <Link
          href="/publicacoes"
          className="text-[0.85rem] font-semibold text-brand-blue transition-colors hover:text-brand-red"
        >
          ← Publicações
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span
            className={`rounded px-1.5 py-0.5 text-[0.62rem] font-bold uppercase tracking-wide ${
              item.tipo === "post"
                ? "bg-brand-red/10 text-brand-red"
                : "bg-brand-blue/10 text-brand-blue"
            }`}
          >
            {item.tipo === "post" ? "Blog" : "Publicação"}
          </span>
          <span className="text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-[#999]">
            {item.categoria} · {item.data ? formatarData(item.data) : item.ano}
          </span>
        </div>

        <h1 className="mt-2 text-[1.7rem] font-bold leading-tight text-brand-blue sm:text-[2rem]">
          {item.titulo}
        </h1>

        {item.tipo === "post" ? (
          <p className="mt-3 text-[0.95rem] text-[#333]">
            Por {item.autores.join(", ")}
            {item.autorInfo && (
              <span className="text-[#888]"> · {item.autorInfo}</span>
            )}
          </p>
        ) : (
          <>
            <p className="mt-3 text-[0.95rem] text-[#333]">
              {item.autores.join("; ")}
            </p>
            <p className="mt-0.5 text-[0.9rem] italic text-[#555]">
              {item.veiculo}
              {item.local ? ` — ${item.local}` : ""}, {item.ano}.
            </p>
          </>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
          {item.areas.map((a) => (
            <span
              key={a}
              className="rounded border border-[#e2e5ea] bg-[#f7f9fc] px-2 py-0.5 text-[0.72rem] text-[#3f4652]"
            >
              {a}
            </span>
          ))}
          {item.doi && (
            <a
              href={`https://doi.org/${item.doi}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[0.78rem] text-[#888] underline-offset-2 hover:text-brand-blue hover:underline"
            >
              DOI: {item.doi}
            </a>
          )}
        </div>

        <hr className="my-8 border-[#eee]" />

        <p className="text-[1rem] leading-[1.8] text-[#333]">{item.resumo}</p>

        {item.conteudo && (
          <div className="mt-6 space-y-5 text-[1rem] leading-[1.8] text-[#333]">
            {item.conteudo
              .split(/\n\s*\n/)
              .map((paragrafo) => paragrafo.trim())
              .filter(Boolean)
              .map((paragrafo, i) => (
                <p key={i} className="whitespace-pre-line">
                  {paragrafo}
                </p>
              ))}
          </div>
        )}

        {relacionados.length > 0 && (
          <section className="mt-12 border-t border-[#eee] pt-8">
            <h2 className="mb-4 text-[0.8rem] font-bold uppercase tracking-[0.1em] text-brand-red">
              Relacionados
            </h2>
            <ul className="space-y-3">
              {relacionados.map((r) => (
                <li key={r.slug}>
                  <Link
                    href={`/publicacoes/${r.slug}`}
                    className="text-[0.92rem] font-semibold text-brand-blue transition-colors hover:text-brand-red"
                  >
                    {r.titulo}
                  </Link>
                  <span className="ml-2 text-[0.78rem] text-[#999]">
                    {r.data ? formatarData(r.data) : r.ano}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </main>
  );
}
