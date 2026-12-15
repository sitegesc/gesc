import Link from "next/link";

import { BotaoConfirmar } from "@/components/admin/BotaoConfirmar";
import {
  AvisosDaUrl,
  Campo,
  Celula,
  Selecao,
  Tabela,
  Titulo,
  botaoPerigo,
  botaoSecundario,
  dataHora,
} from "@/components/admin/ui";
import { WEEKDAY_SHORT } from "@/data/oficinas";
import { exigirAdmin } from "@/lib/admin/auth";
import { buscarInscricoes } from "@/lib/admin/inscricoes";

import { apagarInscricao } from "./actions";

export const metadata = { title: "Inscrições" };

export default async function InscricoesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { supabase } = await exigirAdmin();
  const busca = await searchParams;

  const { data: semestres } = await supabase
    .from("semestres")
    .select("id, ano, numero")
    .order("ano", { ascending: false })
    .order("numero", { ascending: false });

  const semestreId =
    (typeof busca.semestre === "string" && busca.semestre) || semestres?.[0]?.id;
  const oficinaId =
    typeof busca.oficina === "string" && busca.oficina ? busca.oficina : undefined;

  if (!semestreId) {
    return (
      <>
        <Titulo>Inscrições</Titulo>
        <p className="text-sm text-zinc-600">
          Nenhum semestre cadastrado ainda.{" "}
          <Link href="/admin/semestres" className="font-semibold text-brand-blue underline">
            Criar semestre
          </Link>
        </p>
      </>
    );
  }

  const [{ data: oficinas }, inscricoes] = await Promise.all([
    supabase
      .from("oficinas")
      .select("id, titulo")
      .eq("semestre_id", semestreId)
      .order("ordem")
      .order("titulo"),
    buscarInscricoes(supabase, semestreId, oficinaId),
  ]);

  const filtros = new URLSearchParams({ semestre: semestreId });
  if (oficinaId) filtros.set("oficina", oficinaId);
  const aqui = `/admin/inscricoes?${filtros}`;

  return (
    <>
      <Titulo
        acao={
          <a href={`/admin/inscricoes/csv?${filtros}`} className={botaoSecundario}>
            Baixar planilha (CSV)
          </a>
        }
      >
        Inscrições
      </Titulo>
      <AvisosDaUrl busca={busca} />

      <form className="mb-5 flex flex-wrap items-end gap-3">
        <Campo rotulo="Semestre">
          <Selecao name="semestre" defaultValue={semestreId}>
            {(semestres ?? []).map((s) => (
              <option key={s.id} value={s.id}>
                {s.ano}/{s.numero}
              </option>
            ))}
          </Selecao>
        </Campo>
        <Campo rotulo="Oficina" className="min-w-64">
          <Selecao name="oficina" defaultValue={oficinaId ?? ""}>
            <option value="">Todas</option>
            {(oficinas ?? []).map((o) => (
              <option key={o.id} value={o.id}>
                {o.titulo}
              </option>
            ))}
          </Selecao>
        </Campo>
        <button type="submit" className={botaoSecundario}>
          Filtrar
        </button>
        <span className="ml-auto text-sm text-zinc-600">
          {inscricoes.length} inscrição(ões)
        </span>
      </form>

      <Tabela
        cabecalho={["Aluno", "Responsável", "Oficinas (dias possíveis)", "Recebida", ""]}
        linhas={inscricoes.length}
        vazio="Nenhuma inscrição com esses filtros."
      >
        {inscricoes.map((i) => (
          <tr key={i.id}>
            <Celula>
              <p className="font-semibold">{i.aluno_nome}</p>
              <p className="text-xs text-zinc-500">
                {i.idade} anos · Turma {i.turma}
              </p>
            </Celula>
            <Celula>
              <p>{i.responsavel_nome}</p>
              <a href={`tel:${i.telefone.replace(/\D/g, "")}`} className="text-xs text-brand-blue hover:underline">
                {i.telefone}
              </a>
            </Celula>
            <Celula>
              <ul className="space-y-0.5">
                {i.inscricoes_oficinas.map((o) => (
                  <li key={o.oficina_titulo}>
                    {o.oficina_titulo}{" "}
                    <span className="text-xs text-zinc-500">
                      ({o.dias_semana.map((d) => WEEKDAY_SHORT[d]).join(", ")})
                    </span>
                  </li>
                ))}
              </ul>
            </Celula>
            <Celula className="whitespace-nowrap text-xs text-zinc-600">
              {dataHora(i.created_at)}
            </Celula>
            <Celula className="text-right">
              <form action={apagarInscricao.bind(null, i.id, aqui)}>
                <BotaoConfirmar className={botaoPerigo} mensagem={`Apagar a inscrição de ${i.aluno_nome}?`}>
                  Apagar
                </BotaoConfirmar>
              </form>
            </Celula>
          </tr>
        ))}
      </Tabela>
    </>
  );
}
