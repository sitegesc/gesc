import { notFound } from "next/navigation";

import { BotaoConfirmar, BotaoSalvar } from "@/components/admin/BotaoConfirmar";
import {
  AreaTexto,
  AvisosDaUrl,
  Caixa,
  Campo,
  Cartao,
  Entrada,
  Titulo,
  botaoPerigo,
  botaoPrimario,
} from "@/components/admin/ui";
import { WEEKDAY_LABELS } from "@/data/oficinas";
import { exigirAdmin } from "@/lib/admin/auth";

import { apagarOficina, salvarOficina } from "../../../actions";

type Props = {
  params: Promise<{ id: string; oficinaId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata = { title: "Oficina" };

const UUID = /^[0-9a-f-]{36}$/i;

export default async function OficinaPage({ params, searchParams }: Props) {
  const { supabase } = await exigirAdmin();
  const { id, oficinaId } = await params;
  const busca = await searchParams;
  const nova = oficinaId === "nova";

  const { data: semestre } = await supabase
    .from("semestres")
    .select("id, ano, numero")
    .eq("id", id)
    .maybeSingle();
  if (!semestre) notFound();

  let o: Record<string, unknown> | null = null;
  if (!nova) {
    if (!UUID.test(oficinaId)) notFound();
    const { data } = await supabase
      .from("oficinas")
      .select("*")
      .eq("id", oficinaId)
      .eq("semestre_id", id)
      .maybeSingle();
    if (!data) notFound();
    o = data;
  }

  const v = <T,>(campo: string, padrao: T): T => (o?.[campo] as T) ?? padrao;
  const dias = v<number[]>("dias_semana", []);
  const juntar = (lista: string[] | null) => (lista ?? []).join("\n\n");

  return (
    <>
      <Titulo voltar={{ href: `/admin/semestres/${id}`, rotulo: `Semestre ${semestre.ano}/${semestre.numero}` }}>
        {nova ? "Nova oficina" : v("titulo", "")}
      </Titulo>
      <AvisosDaUrl busca={busca} />

      <form action={salvarOficina.bind(null, id, nova ? null : oficinaId)} className="space-y-6">
        <Cartao titulo="Identificação">
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo rotulo="Nome completo" className="sm:col-span-2">
              <Entrada name="titulo" defaultValue={v("titulo", "")} required maxLength={200} />
            </Campo>
            <Campo rotulo="Nome curto" dica="Aparece nas pílulas do calendário. Em branco = nome completo.">
              <Entrada name="titulo_curto" defaultValue={v("titulo_curto", "")} maxLength={60} />
            </Campo>
            <Campo rotulo="Identificador (slug)" dica="Em branco = gerado do nome.">
              <Entrada name="slug" defaultValue={v("slug", "")} pattern="[a-z0-9-]*" maxLength={80} />
            </Campo>
            <Campo rotulo="Descrição" dica="Separe parágrafos com uma linha em branco." className="sm:col-span-2">
              <AreaTexto name="descricao" rows={5} defaultValue={juntar(v<string[] | null>("descricao", null))} />
            </Campo>
          </div>
        </Cartao>

        <Cartao titulo="Agenda">
          <fieldset className="mb-4">
            <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-600">
              Dias possíveis
            </legend>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {WEEKDAY_LABELS.map((rotulo, dia) => (
                <Caixa
                  key={dia}
                  name="dias_semana"
                  value={dia}
                  defaultChecked={dias.includes(dia)}
                  rotulo={rotulo}
                />
              ))}
            </div>
          </fieldset>
          <div className="grid gap-4 sm:grid-cols-3">
            <Campo rotulo="Horário">
              <Entrada name="horario" type="time" defaultValue={v("horario", "14:00")} required />
            </Campo>
            <Campo rotulo="Duração de cada encontro (min)">
              <Entrada name="duracao_min" type="number" min={15} max={600} step={5} defaultValue={v("duracao_min", 120)} required />
            </Campo>
            <Campo rotulo="Quantidade de encontros">
              <Entrada name="encontros" type="number" min={1} max={60} defaultValue={v("encontros", 4)} required />
            </Campo>
            <Campo rotulo="Data do 1º encontro" dica="Opcional. Em branco = início do semestre.">
              <Entrada name="data_inicio" type="date" defaultValue={v("data_inicio", "")} />
            </Campo>
            <Campo rotulo="Sala" dica="Opcional. Em branco = sala padrão do semestre.">
              <Entrada name="sala" defaultValue={v("sala", "")} />
            </Campo>
            <Campo rotulo="Cor no calendário">
              <Entrada name="cor" type="color" defaultValue={v("cor", "#1b5fb0")} className="h-10 p-1" />
            </Campo>
          </div>
        </Cartao>

        <Cartao titulo="Turmas por idade">
          <Caixa
            name="por_idade"
            defaultChecked={v("por_idade", false)}
            rotulo="Separar turmas por idade (até 9 anos → Turma 1; 10 ou mais → Turma 2)"
          />
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Campo rotulo="Descrição para até 9 anos" dica="Opcional. Preencha as duas para trocar o texto conforme a idade.">
              <AreaTexto name="descricao_ate9" defaultValue={juntar(v<string[] | null>("descricao_ate9", null))} />
            </Campo>
            <Campo rotulo="Descrição para 10 anos ou mais">
              <AreaTexto name="descricao_10mais" defaultValue={juntar(v<string[] | null>("descricao_10mais", null))} />
            </Campo>
          </div>
        </Cartao>

        <Cartao titulo="Exibição">
          <div className="flex flex-wrap items-end gap-6">
            <Campo rotulo="Ordem" dica="Menor aparece primeiro.">
              <Entrada name="ordem" type="number" defaultValue={v("ordem", 0)} className="w-28" />
            </Campo>
            <Caixa name="ativa" defaultChecked={v("ativa", true)} rotulo="Ativa (aparece no site e aceita inscrições)" />
          </div>
        </Cartao>

        <BotaoSalvar className={botaoPrimario}>Salvar oficina</BotaoSalvar>
      </form>

      {!nova && (
        <form action={apagarOficina.bind(null, id, oficinaId)} className="mt-8 border-t border-zinc-200 pt-6">
          <BotaoConfirmar className={botaoPerigo} mensagem="Apagar esta oficina? As inscrições já feitas continuam guardadas.">
            Apagar oficina
          </BotaoConfirmar>
        </form>
      )}
    </>
  );
}
