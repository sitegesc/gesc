import Link from "next/link";

import {
  AvisosDaUrl,
  Celula,
  Selo,
  Tabela,
  Titulo,
  botaoPrimario,
} from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin/auth";

export const metadata = { title: "Publicações" };

export default async function PublicacoesAdmin({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { supabase } = await exigirAdmin();
  const busca = await searchParams;
  const { data } = await supabase
    .from("publicacoes")
    .select("slug, tipo, titulo, ano, data, categoria, publicado")
    .order("ano", { ascending: false })
    .order("data", { ascending: false, nullsFirst: false });
  const lista = data ?? [];

  return (
    <>
      <Titulo acao={<Link href="/admin/publicacoes/nova" className={botaoPrimario}>+ Nova publicação</Link>}>
        Publicações
      </Titulo>
      <AvisosDaUrl busca={busca} />

      <Tabela
        cabecalho={["Título", "Tipo", "Categoria", "Data", "Situação", ""]}
        linhas={lista.length}
        vazio="Nenhuma publicação ainda."
      >
        {lista.map((p) => (
          <tr key={p.slug}>
            <Celula className="font-semibold">{p.titulo}</Celula>
            <Celula>{p.tipo === "post" ? "Post" : "Publicação"}</Celula>
            <Celula>{p.categoria}</Celula>
            <Celula className="whitespace-nowrap">{p.data ? p.data.split("-").reverse().join("/") : p.ano}</Celula>
            <Celula>
              <Selo cor={p.publicado ? "verde" : "zinc"}>{p.publicado ? "Publicada" : "Rascunho"}</Selo>
            </Celula>
            <Celula className="text-right">
              <Link href={`/admin/publicacoes/${p.slug}`} className="font-semibold text-brand-blue hover:underline">
                Editar
              </Link>
            </Celula>
          </tr>
        ))}
      </Tabela>
    </>
  );
}
