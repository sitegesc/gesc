import { BotaoConfirmar, BotaoSalvar } from "@/components/admin/BotaoConfirmar";
import {
  AvisosDaUrl,
  Caixa,
  Campo,
  Cartao,
  Entrada,
  Titulo,
  botaoPerigo,
  botaoPrimario,
  botaoSecundario,
} from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin/auth";

import { apagarMembro, salvarMembro } from "./actions";

export const metadata = { title: "Equipe" };

type Membro = {
  id: string;
  nome: string;
  ordem: number;
  ativo: boolean;
  papel?: string;
  linha?: string;
  instituicao?: string;
  area?: string;
};

const CAMPOS = {
  bolsistas: [
    { nome: "papel", rotulo: "Papel", exemplo: "Iniciação Científica — Engenharia de Transportes", obrigatorio: true },
    { nome: "linha", rotulo: "Linha de pesquisa", exemplo: "Modelagem e Simulação", obrigatorio: false },
  ],
  colaboradores: [
    { nome: "instituicao", rotulo: "Instituição", exemplo: "Sciences Po Paris", obrigatorio: false },
    { nome: "area", rotulo: "Área", exemplo: "Sociofísica", obrigatorio: false },
  ],
} as const;

function Linha({ tabela, m }: { tabela: keyof typeof CAMPOS; m?: Membro }) {
  return (
    <div className="flex flex-col gap-2 border-b border-zinc-100 py-3 last:border-b-0 lg:flex-row lg:items-end">
      <form action={salvarMembro.bind(null, tabela, m?.id ?? null)} className="grid flex-1 gap-2 sm:grid-cols-[1.2fr_1.4fr_1.2fr_5rem_auto_auto] sm:items-end">
        <Campo rotulo="Nome">
          <Entrada name="nome" defaultValue={m?.nome} required placeholder={m ? undefined : "Nome completo"} />
        </Campo>
        {CAMPOS[tabela].map((c) => (
          <Campo key={c.nome} rotulo={c.rotulo}>
            <Entrada name={c.nome} defaultValue={m?.[c.nome]} required={c.obrigatorio} placeholder={m ? undefined : c.exemplo} />
          </Campo>
        ))}
        <Campo rotulo="Ordem">
          <Entrada name="ordem" type="number" defaultValue={m?.ordem ?? 0} />
        </Campo>
        <div className="pb-2">
          <Caixa name="ativo" defaultChecked={m?.ativo ?? true} rotulo="No site" />
        </div>
        <BotaoSalvar className={m ? botaoSecundario : botaoPrimario}>{m ? "Salvar" : "Adicionar"}</BotaoSalvar>
      </form>
      {m && (
        <form action={apagarMembro.bind(null, tabela, m.id)}>
          <BotaoConfirmar className={botaoPerigo} mensagem={`Remover ${m.nome}?`}>
            Remover
          </BotaoConfirmar>
        </form>
      )}
    </div>
  );
}

export default async function EquipeAdmin({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { supabase } = await exigirAdmin();
  const busca = await searchParams;
  const [{ data: bolsistas }, { data: colaboradores }] = await Promise.all([
    supabase.from("bolsistas").select("*").order("ordem").order("nome"),
    supabase.from("colaboradores").select("*").order("ordem").order("nome"),
  ]);

  return (
    <>
      <Titulo>Equipe</Titulo>
      <AvisosDaUrl busca={busca} />
      <p className="mb-6 text-sm text-zinc-600">
        A coordenação (com fotos e biografias) continua fixa no código. Aqui
        ficam bolsistas e colaboradores.
      </p>

      <Cartao titulo="Bolsistas" className="mb-6">
        {(bolsistas as Membro[] | null)?.map((m) => <Linha key={m.id} tabela="bolsistas" m={m} />)}
        <div className="mt-2 rounded-md bg-zinc-50 px-3">
          <Linha tabela="bolsistas" />
        </div>
      </Cartao>

      <Cartao titulo="Colaboradores">
        {(colaboradores as Membro[] | null)?.map((m) => <Linha key={m.id} tabela="colaboradores" m={m} />)}
        <div className="mt-2 rounded-md bg-zinc-50 px-3">
          <Linha tabela="colaboradores" />
        </div>
      </Cartao>
    </>
  );
}
