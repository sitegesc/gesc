import { notFound } from "next/navigation";

import { BotaoConfirmar, BotaoSalvar } from "@/components/admin/BotaoConfirmar";
import {
  AreaTexto,
  AvisosDaUrl,
  Caixa,
  Campo,
  Cartao,
  Entrada,
  Selecao,
  Titulo,
  botaoPerigo,
  botaoPrimario,
} from "@/components/admin/ui";
import { ORDEM_TIPOS, TIPOS_ORIENTACAO } from "@/data/equipe";
import { exigirAdmin } from "@/lib/admin/auth";

import { apagarOrientacao, salvarOrientacao } from "../actions";

export const metadata = { title: "Orientação" };

const UUID = /^[0-9a-f-]{36}$/i;

export default async function OrientacaoAdmin({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { supabase } = await exigirAdmin();
  const { id } = await params;
  const busca = await searchParams;
  const nova = id === "nova";

  let o: Record<string, unknown> | null = null;
  if (!nova) {
    if (!UUID.test(id)) notFound();
    const { data } = await supabase.from("orientacoes").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    o = data;
  }
  const v = <T,>(campo: string, padrao: T): T => (o?.[campo] as T) ?? padrao;

  return (
    <>
      <Titulo voltar={{ href: "/admin/orientacoes", rotulo: "Orientações" }}>
        {nova ? "Nova orientação" : "Editar orientação"}
      </Titulo>
      <AvisosDaUrl busca={busca} />

      <form action={salvarOrientacao.bind(null, nova ? null : id)} className="space-y-6">
        <Cartao>
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo rotulo="Título do trabalho" className="sm:col-span-2">
              <AreaTexto name="titulo" rows={2} defaultValue={v("titulo", "")} required />
            </Campo>
            <Campo rotulo="Estudante(s)" dica="Um nome por linha.">
              <AreaTexto name="estudantes" rows={3} defaultValue={v<string[]>("estudantes", []).join("\n")} required />
            </Campo>
            <div className="grid gap-4">
              <Campo rotulo="Tipo">
                <Selecao name="tipo" defaultValue={v("tipo", "ic")}>
                  {ORDEM_TIPOS.map((t) => (
                    <option key={t} value={t}>{TIPOS_ORIENTACAO[t]}</option>
                  ))}
                </Selecao>
              </Campo>
              <Campo rotulo="Situação">
                <Selecao name="situacao" defaultValue={v("situacao", "andamento")}>
                  <option value="andamento">Em andamento</option>
                  <option value="concluida">Concluída</option>
                </Selecao>
              </Campo>
            </div>
          </div>
        </Cartao>

        <Cartao titulo="Detalhes">
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo rotulo="Curso" dica="Ex: Engenharia de Transportes, Mestrado em Tecnologia">
              <Entrada name="curso" defaultValue={v("curso", "")} />
            </Campo>
            <Campo rotulo="Instituição">
              <Entrada name="instituicao" defaultValue={v("instituicao", "")} />
            </Campo>
            <Campo rotulo="Fomento" dica="Separe por vírgula. Ex: CNPq, DEAPE/Unicamp">
              <Entrada name="fomento" defaultValue={v<string[]>("fomento", []).join(", ")} />
            </Campo>
            <div className="grid grid-cols-2 gap-4">
              <Campo rotulo="Ano de início">
                <Entrada name="ano_inicio" type="number" min={1990} max={2100} defaultValue={v("ano_inicio", "")} />
              </Campo>
              <Campo rotulo="Ano de conclusão">
                <Entrada name="ano_fim" type="number" min={1990} max={2100} defaultValue={v("ano_fim", "")} />
              </Campo>
            </div>
            <Campo rotulo="Orientador(a)" dica="Pode ficar em branco se o GESC só coorienta.">
              <Entrada name="orientador" defaultValue={v("orientador", "")} />
            </Campo>
            <Campo rotulo="Coorientador(a)">
              <Entrada name="coorientador" defaultValue={v("coorientador", "")} />
            </Campo>
          </div>
        </Cartao>

        <div className="flex flex-wrap items-end gap-6">
          <Campo rotulo="Ordem" dica="Menor aparece primeiro.">
            <Entrada name="ordem" type="number" defaultValue={v("ordem", 0)} className="w-28" />
          </Campo>
          <Caixa name="ativo" defaultChecked={v("ativo", true)} rotulo="Aparece no site" />
          <BotaoSalvar className={botaoPrimario}>Salvar</BotaoSalvar>
        </div>
      </form>

      {!nova && (
        <form action={apagarOrientacao.bind(null, id)} className="mt-8 border-t border-zinc-200 pt-6">
          <BotaoConfirmar className={botaoPerigo} mensagem="Apagar esta orientação?">
            Apagar orientação
          </BotaoConfirmar>
        </form>
      )}
    </>
  );
}
