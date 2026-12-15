import Link from "next/link";
import { notFound } from "next/navigation";

import { BotaoConfirmar, BotaoSalvar } from "@/components/admin/BotaoConfirmar";
import {
  AvisosDaUrl,
  Caixa,
  Campo,
  Cartao,
  Celula,
  Entrada,
  Selecao,
  Selo,
  Tabela,
  Titulo,
  botaoPerigo,
  botaoPrimario,
  botaoSecundario,
} from "@/components/admin/ui";
import { WEEKDAY_SHORT } from "@/data/oficinas";
import { exigirAdmin } from "@/lib/admin/auth";

import {
  apagarSemestre,
  copiarOficinas,
  salvarSemestre,
} from "../actions";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  return { title: `Semestre ${id.replace("-", "/")}` };
}

export default async function SemestrePage({ params, searchParams }: Props) {
  const { supabase } = await exigirAdmin();
  const { id } = await params;
  const busca = await searchParams;

  const [{ data: semestre }, { data: oficinas }, { data: outros }, { count: inscricoes }] =
    await Promise.all([
      supabase.from("semestres").select("*").eq("id", id).maybeSingle(),
      supabase
        .from("oficinas")
        .select("id, titulo, dias_semana, horario, encontros, ativa, por_idade, cor")
        .eq("semestre_id", id)
        .order("ordem")
        .order("titulo"),
      supabase.from("semestres").select("id, ano, numero").neq("id", id).order("ano").order("numero"),
      supabase
        .from("inscricoes")
        .select("id", { count: "exact", head: true })
        .eq("semestre_id", id),
    ]);
  if (!semestre) notFound();

  const rotulo = `${semestre.ano}/${semestre.numero}`;
  const lista = oficinas ?? [];

  return (
    <>
      <Titulo
        voltar={{ href: "/admin/semestres", rotulo: "Semestres" }}
        acao={
          <Link
            href={`/admin/inscricoes?semestre=${id}`}
            className={botaoSecundario}
          >
            Ver {inscricoes ?? 0} inscrição(ões)
          </Link>
        }
      >
        Semestre {rotulo}
      </Titulo>
      <AvisosDaUrl busca={busca} />

      <Cartao titulo="Configuração">
        <form action={salvarSemestre.bind(null, id)} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo rotulo="Início das oficinas" dica="Cada oficina começa no primeiro dia possível a partir desta data.">
              <Entrada name="data_inicio" type="date" defaultValue={semestre.data_inicio} required />
            </Campo>
            <Campo rotulo="Sala padrão" dica="Usada quando a oficina não tem sala própria.">
              <Entrada name="sala" defaultValue={semestre.sala} />
            </Campo>
          </div>
          <div className="flex flex-col gap-2.5">
            <Caixa
              name="publicado"
              defaultChecked={semestre.publicado}
              rotulo={<>Publicado <span className="text-zinc-500">— aparece no calendário do site</span></>}
            />
            <Caixa
              name="inscricoes_abertas"
              defaultChecked={semestre.inscricoes_abertas}
              rotulo={<>Inscrições de alunos abertas <span className="text-zinc-500">— formulário dos pais (precisa estar publicado)</span></>}
            />
            <Caixa
              name="propostas_abertas"
              defaultChecked={semestre.propostas_abertas}
              rotulo={<>Propostas de oficina abertas <span className="text-zinc-500">— formulário de professores/aplicadores</span></>}
            />
          </div>
          <BotaoSalvar className={botaoPrimario}>Salvar semestre</BotaoSalvar>
        </form>
      </Cartao>

      <div className="mt-8 mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-zinc-900">Oficinas</h2>
        <Link href={`/admin/semestres/${id}/oficinas/nova`} className={botaoPrimario}>
          + Nova oficina
        </Link>
      </div>

      <Tabela
        cabecalho={["Oficina", "Dias", "Horário", "Encontros", "Situação", ""]}
        linhas={lista.length}
        vazio="Nenhuma oficina neste semestre ainda."
      >
        {lista.map((o) => (
          <tr key={o.id}>
            <Celula>
              <span className="flex items-center gap-2 font-semibold">
                <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: o.cor }} />
                {o.titulo}
              </span>
              {o.por_idade && <span className="text-xs text-zinc-500">Turmas por idade</span>}
            </Celula>
            <Celula>{(o.dias_semana as number[]).map((d) => WEEKDAY_SHORT[d]).join(", ")}</Celula>
            <Celula className="tabular-nums">{o.horario}</Celula>
            <Celula className="tabular-nums">{o.encontros}</Celula>
            <Celula>
              <Selo cor={o.ativa ? "verde" : "zinc"}>{o.ativa ? "Ativa" : "Inativa"}</Selo>
            </Celula>
            <Celula className="text-right">
              <Link
                href={`/admin/semestres/${id}/oficinas/${o.id}`}
                className="font-semibold text-brand-blue hover:underline"
              >
                Editar
              </Link>
            </Celula>
          </tr>
        ))}
      </Tabela>

      {(outros ?? []).length > 0 && (
        <Cartao titulo="Copiar oficinas de outro semestre" className="mt-6">
          <form action={copiarOficinas.bind(null, id)} className="flex flex-wrap items-end gap-3">
            <Campo rotulo="Semestre de origem" className="min-w-48">
              <Selecao name="origem" required>
                {(outros ?? []).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.ano}/{s.numero}
                  </option>
                ))}
              </Selecao>
            </Campo>
            <BotaoSalvar className={botaoSecundario} pendente="Copiando…">
              Copiar oficinas
            </BotaoSalvar>
          </form>
          <p className="mt-2 text-xs text-zinc-500">
            As cópias entram inativas; ajuste dias e horários e ative cada uma.
          </p>
        </Cartao>
      )}

      <Cartao titulo="Zona de perigo" className="mt-6 border-red-200">
        <form action={apagarSemestre.bind(null, id)} className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-zinc-600">
            Apaga o semestre e todas as oficinas dele. Não é possível se já houver inscrições.
          </p>
          <BotaoConfirmar
            className={botaoPerigo}
            mensagem={`Apagar o semestre ${rotulo} e todas as oficinas dele?`}
          >
            Apagar semestre
          </BotaoConfirmar>
        </form>
      </Cartao>
    </>
  );
}
