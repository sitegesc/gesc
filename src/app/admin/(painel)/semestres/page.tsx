import Link from "next/link";

import { BotaoSalvar } from "@/components/admin/BotaoConfirmar";
import {
  AvisosDaUrl,
  Campo,
  Cartao,
  Celula,
  Entrada,
  Selecao,
  Selo,
  Tabela,
  Titulo,
  botaoPrimario,
  dataCurta,
} from "@/components/admin/ui";
import { ANO_INICIAL } from "@/data/oficinas";
import { exigirAdmin } from "@/lib/admin/auth";

import { criarSemestre } from "./actions";

export const metadata = { title: "Semestres" };

export default async function SemestresPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { supabase } = await exigirAdmin();
  const busca = await searchParams;

  const [{ data: semestres }, { data: oficinas }] = await Promise.all([
    supabase.from("semestres").select("*").order("ano").order("numero"),
    supabase.from("oficinas").select("semestre_id"),
  ]);
  const lista = semestres ?? [];

  // Sugere o próximo semestre que ainda não existe.
  const ultimo = lista[lista.length - 1];
  const proximo = ultimo
    ? ultimo.numero === 1
      ? { ano: ultimo.ano, numero: 2 }
      : { ano: ultimo.ano + 1, numero: 1 }
    : { ano: ANO_INICIAL, numero: 1 };
  const anoAtual = new Date().getFullYear();
  const anos = Array.from(
    { length: Math.max(anoAtual, proximo.ano) + 3 - ANO_INICIAL },
    (_, i) => ANO_INICIAL + i,
  );

  return (
    <>
      <Titulo>Semestres e oficinas</Titulo>
      <AvisosDaUrl busca={busca} />

      <Tabela
        cabecalho={["Semestre", "Início", "Oficinas", "Situação", ""]}
        linhas={lista.length}
        vazio="Nenhum semestre ainda. Crie o primeiro abaixo."
      >
        {lista.map((s) => (
          <tr key={s.id}>
            <Celula className="font-semibold">
              {s.ano}/{s.numero}
            </Celula>
            <Celula>{dataCurta(s.data_inicio)}</Celula>
            <Celula className="tabular-nums">
              {(oficinas ?? []).filter((o) => o.semestre_id === s.id).length}
            </Celula>
            <Celula className="space-x-1">
              <Selo cor={s.publicado ? "verde" : "zinc"}>
                {s.publicado ? "Publicado" : "Rascunho"}
              </Selo>
              {s.inscricoes_abertas && <Selo cor="azul">Inscrições abertas</Selo>}
              {s.propostas_abertas && <Selo cor="amarelo">Propostas abertas</Selo>}
            </Celula>
            <Celula className="text-right">
              <Link
                href={`/admin/semestres/${s.id}`}
                className="font-semibold text-brand-blue hover:underline"
              >
                Abrir
              </Link>
            </Celula>
          </tr>
        ))}
      </Tabela>

      <Cartao titulo="Novo semestre" className="mt-8">
        <form action={criarSemestre} className="grid gap-4 sm:grid-cols-5 sm:items-end">
          <Campo rotulo="Ano">
            <Selecao name="ano" defaultValue={proximo.ano} required>
              {anos.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </Selecao>
          </Campo>
          <Campo rotulo="Semestre">
            <Selecao name="numero" defaultValue={proximo.numero} required>
              <option value={1}>1º semestre</option>
              <option value={2}>2º semestre</option>
            </Selecao>
          </Campo>
          <Campo rotulo="Início das oficinas">
            <Entrada name="data_inicio" type="date" min={`${ANO_INICIAL - 1}-01-01`} required />
          </Campo>
          <Campo rotulo="Sala padrão">
            <Entrada name="sala" placeholder="Ex: SA10 - Explora" />
          </Campo>
          <BotaoSalvar className={botaoPrimario}>Criar</BotaoSalvar>
        </form>
        <p className="mt-3 text-xs text-zinc-500">
          O semestre nasce como rascunho (fora do site). Depois de cadastrar as
          oficinas, marque “Publicado” e abra as inscrições.
        </p>
      </Cartao>
    </>
  );
}
