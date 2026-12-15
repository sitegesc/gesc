import Link from "next/link";

import {
  AvisosDaUrl,
  Celula,
  Selo,
  Tabela,
  Titulo,
  botaoPrimario,
} from "@/components/admin/ui";
import { TIPOS_ORIENTACAO, type TipoOrientacao } from "@/data/equipe";
import { exigirAdmin } from "@/lib/admin/auth";

export const metadata = { title: "Orientações" };

export default async function OrientacoesAdmin({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { supabase } = await exigirAdmin();
  const busca = await searchParams;
  const { data } = await supabase
    .from("orientacoes")
    .select("id, estudantes, titulo, tipo, situacao, ano_inicio, ano_fim, ativo")
    .order("situacao")
    .order("tipo")
    .order("titulo");
  const lista = data ?? [];

  return (
    <>
      <Titulo acao={<Link href="/admin/orientacoes/nova" className={botaoPrimario}>+ Nova orientação</Link>}>
        Orientações
      </Titulo>
      <AvisosDaUrl busca={busca} />

      <Tabela
        cabecalho={["Estudante(s) e trabalho", "Tipo", "Situação", "Ano", ""]}
        linhas={lista.length}
        vazio="Nenhuma orientação cadastrada."
      >
        {lista.map((o) => (
          <tr key={o.id}>
            <Celula>
              <p className="font-semibold">{(o.estudantes as string[]).join(", ")}</p>
              <p className="text-xs text-zinc-500">{o.titulo}</p>
            </Celula>
            <Celula className="whitespace-nowrap">{TIPOS_ORIENTACAO[o.tipo as TipoOrientacao]}</Celula>
            <Celula className="space-x-1 whitespace-nowrap">
              <Selo cor={o.situacao === "andamento" ? "azul" : "zinc"}>
                {o.situacao === "andamento" ? "Em andamento" : "Concluída"}
              </Selo>
              {!o.ativo && <Selo cor="amarelo">Oculta</Selo>}
            </Celula>
            <Celula className="tabular-nums">{o.situacao === "concluida" ? o.ano_fim ?? "—" : o.ano_inicio ?? "—"}</Celula>
            <Celula className="text-right">
              <Link href={`/admin/orientacoes/${o.id}`} className="font-semibold text-brand-blue hover:underline">
                Editar
              </Link>
            </Celula>
          </tr>
        ))}
      </Tabela>
    </>
  );
}
