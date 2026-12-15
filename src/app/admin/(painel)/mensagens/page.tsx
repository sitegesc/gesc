import Link from "next/link";

import { BotaoConfirmar, BotaoSalvar } from "@/components/admin/BotaoConfirmar";
import {
  AvisosDaUrl,
  Selo,
  Titulo,
  botaoPerigo,
  botaoSecundario,
  dataHora,
} from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin/auth";

import { apagarMensagem, marcarLida } from "./actions";

export const metadata = { title: "Mensagens" };

export default async function MensagensPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { supabase } = await exigirAdmin();
  const busca = await searchParams;
  const soNaoLidas = busca.filtro === "nao-lidas";

  let q = supabase.from("mensagens_contato").select("*").order("created_at", { ascending: false });
  if (soNaoLidas) q = q.eq("lida", false);
  const { data } = await q;
  const mensagens = data ?? [];
  const aqui = soNaoLidas ? "/admin/mensagens?filtro=nao-lidas" : "/admin/mensagens";

  return (
    <>
      <Titulo
        acao={
          <Link
            href={soNaoLidas ? "/admin/mensagens" : "/admin/mensagens?filtro=nao-lidas"}
            className={botaoSecundario}
          >
            {soNaoLidas ? "Ver todas" : "Só não lidas"}
          </Link>
        }
      >
        Mensagens do contato
      </Titulo>
      <AvisosDaUrl busca={busca} />

      {mensagens.length === 0 ? (
        <p className="rounded-lg border border-dashed border-zinc-300 bg-white px-4 py-10 text-center text-sm text-zinc-500">
          Nenhuma mensagem por aqui.
        </p>
      ) : (
        <div className="space-y-4">
          {mensagens.map((m) => (
            <article
              key={m.id}
              className={`rounded-lg border bg-white p-5 shadow-sm ${m.lida ? "border-zinc-200" : "border-brand-blue/40"}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-zinc-900">{m.nome}</h2>
                  <p className="text-sm text-zinc-600">
                    <a href={`mailto:${m.email}`} className="text-brand-blue hover:underline">{m.email}</a>
                    {m.instituicao ? ` · ${m.instituicao}` : ""}
                    {m.area ? ` · ${m.area}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {!m.lida && <Selo cor="azul">Não lida</Selo>}
                  <span className="text-xs text-zinc-500">{dataHora(m.created_at)}</span>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm text-zinc-800">{m.mensagem}</p>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-zinc-100 pt-4">
                <form action={marcarLida.bind(null, m.id, !m.lida, aqui)}>
                  <BotaoSalvar className={botaoSecundario}>
                    {m.lida ? "Marcar como não lida" : "Marcar como lida"}
                  </BotaoSalvar>
                </form>
                <form action={apagarMensagem.bind(null, m.id, aqui)}>
                  <BotaoConfirmar className={botaoPerigo} mensagem={`Apagar a mensagem de ${m.nome}?`}>
                    Apagar
                  </BotaoConfirmar>
                </form>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
