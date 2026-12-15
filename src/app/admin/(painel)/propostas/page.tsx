import Link from "next/link";

import { BotaoConfirmar, BotaoSalvar } from "@/components/admin/BotaoConfirmar";
import {
  AvisosDaUrl,
  Selecao,
  Selo,
  Titulo,
  botaoPerigo,
  botaoSecundario,
  dataHora,
} from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin/auth";

import { apagarProposta, mudarStatus } from "./actions";

export const metadata = { title: "Propostas de oficina" };

const STATUS = {
  nova: { rotulo: "Nova", cor: "azul" },
  em_analise: { rotulo: "Em análise", cor: "amarelo" },
  aprovada: { rotulo: "Aprovada", cor: "verde" },
  recusada: { rotulo: "Recusada", cor: "vermelho" },
} as const;
type Status = keyof typeof STATUS;

const DIAS: Record<string, string> = {
  segunda: "Seg", terca: "Ter", quarta: "Qua", quinta: "Qui", sexta: "Sex", sabado: "Sáb",
};

export default async function PropostasPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { supabase } = await exigirAdmin();
  const busca = await searchParams;
  const filtro = typeof busca.status === "string" && busca.status in STATUS ? (busca.status as Status) : null;

  let q = supabase.from("propostas_oficina").select("*").order("created_at", { ascending: false });
  if (filtro) q = q.eq("status", filtro);
  const { data } = await q;
  const propostas = data ?? [];
  const aqui = filtro ? `/admin/propostas?status=${filtro}` : "/admin/propostas";

  return (
    <>
      <Titulo>Propostas de oficina</Titulo>
      <AvisosDaUrl busca={busca} />

      <nav className="mb-5 flex flex-wrap gap-2 text-sm">
        <Link href="/admin/propostas" className={`${botaoSecundario} ${!filtro ? "border-brand-blue text-brand-blue" : ""}`}>
          Todas
        </Link>
        {(Object.keys(STATUS) as Status[]).map((s) => (
          <Link
            key={s}
            href={`/admin/propostas?status=${s}`}
            className={`${botaoSecundario} ${filtro === s ? "border-brand-blue text-brand-blue" : ""}`}
          >
            {STATUS[s].rotulo}
          </Link>
        ))}
      </nav>

      {propostas.length === 0 ? (
        <p className="rounded-lg border border-dashed border-zinc-300 bg-white px-4 py-10 text-center text-sm text-zinc-500">
          Nenhuma proposta por aqui.
        </p>
      ) : (
        <div className="space-y-4">
          {propostas.map((p) => {
            const st = STATUS[p.status as Status] ?? STATUS.nova;
            return (
              <article key={p.id} className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-zinc-900">{p.oficina_nome}</h2>
                    <p className="text-sm text-zinc-600">
                      {p.nome}
                      {p.aluno_unicamp ? ` · aluno(a) UNICAMP, RA ${p.ra}` : ""}
                      {p.semestre_id ? ` · semestre ${String(p.semestre_id).replace("-", "/")}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Selo cor={st.cor}>{st.rotulo}</Selo>
                    <span className="text-xs text-zinc-500">{dataHora(p.created_at)}</span>
                  </div>
                </div>

                <p className="mt-3 whitespace-pre-line text-sm text-zinc-800">{p.descricao}</p>

                <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm text-zinc-700 sm:grid-cols-2">
                  <div><dt className="inline text-zinc-500">Dias: </dt><dd className="inline">{(p.dias as string[]).map((d) => DIAS[d] ?? d).join(", ")}</dd></div>
                  <div><dt className="inline text-zinc-500">Horário: </dt><dd className="inline">{p.horario}</dd></div>
                  <div><dt className="inline text-zinc-500">Duração por dia: </dt><dd className="inline">{String(p.duracao_horas).replace(".", ",")} h</dd></div>
                  <div><dt className="inline text-zinc-500">Total de oficinas: </dt><dd className="inline">{p.total_oficinas}</dd></div>
                  <div><dt className="inline text-zinc-500">E-mail: </dt><dd className="inline"><a href={`mailto:${p.email}`} className="text-brand-blue hover:underline">{p.email}</a></dd></div>
                  <div><dt className="inline text-zinc-500">WhatsApp: </dt><dd className="inline">{p.whatsapp}</dd></div>
                </dl>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-4">
                  <form action={mudarStatus.bind(null, p.id, aqui)} className="flex items-center gap-2">
                    <Selecao name="status" defaultValue={p.status} className="w-40">
                      {(Object.keys(STATUS) as Status[]).map((s) => (
                        <option key={s} value={s}>{STATUS[s].rotulo}</option>
                      ))}
                    </Selecao>
                    <BotaoSalvar className={botaoSecundario}>Atualizar</BotaoSalvar>
                  </form>
                  <form action={apagarProposta.bind(null, p.id, aqui)}>
                    <BotaoConfirmar className={botaoPerigo} mensagem={`Apagar a proposta “${p.oficina_nome}”?`}>
                      Apagar
                    </BotaoConfirmar>
                  </form>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
