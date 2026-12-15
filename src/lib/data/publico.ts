import "server-only";

import { cache } from "react";

import type { Bolsista, Colaborador, Orientacao } from "@/data/equipe";
import type { Oficina, Semestre, SemestreComOficinas } from "@/data/oficinas";
import type { ItemPublicacao } from "@/data/publicacoes";
import { supabaseConfigurado } from "@/lib/supabase/env";
import { supabasePublico } from "@/lib/supabase/publico";

// Leitura do conteúdo público do banco. Sem Supabase configurado (CI,
// máquina sem .env) tudo volta vazio e as páginas mostram o aviso de
// "ainda não publicado". Um erro do banco também vira lista vazia (e vai
// para o log), para uma instabilidade não derrubar o site inteiro.

function logErro(onde: string, error: { message: string } | null) {
  if (error) console.error(`[supabase] ${onde}: ${error.message}`);
}

// ----------------------------------------------------------------------
// Linhas do banco → tipos do site
// ----------------------------------------------------------------------

export type SemestreRow = {
  id: string;
  ano: number;
  numero: number;
  data_inicio: string;
  sala: string;
  publicado: boolean;
  inscricoes_abertas: boolean;
  propostas_abertas: boolean;
};

export type OficinaRow = {
  id: string;
  semestre_id: string;
  slug: string;
  titulo: string;
  titulo_curto: string;
  descricao: string[];
  dias_semana: number[];
  horario: string;
  duracao_min: number;
  encontros: number;
  cor: string;
  sala: string | null;
  data_inicio: string | null;
  por_idade: boolean;
  descricao_ate9: string[] | null;
  descricao_10mais: string[] | null;
  ordem: number;
  ativa: boolean;
};

export type PublicacaoRow = {
  slug: string;
  tipo: "post" | "publicacao";
  titulo: string;
  autores: string[];
  autor_info: string | null;
  ano: number;
  data: string | null;
  categoria: string;
  areas: string[];
  resumo: string;
  conteudo: string | null;
  veiculo: string | null;
  local: string | null;
  doi: string | null;
  publicado: boolean;
};

export function semestreDeRow(r: SemestreRow): Semestre {
  return {
    id: r.id,
    ano: r.ano,
    numero: r.numero === 2 ? 2 : 1,
    rotulo: `${r.ano}/${r.numero}`,
    dataInicio: r.data_inicio,
    sala: r.sala,
    inscricoesAbertas: r.inscricoes_abertas,
    propostasAbertas: r.propostas_abertas,
  };
}

export function oficinaDeRow(r: OficinaRow): Oficina {
  const descricaoPorIdade =
    r.descricao_ate9?.length && r.descricao_10mais?.length
      ? { upTo9: r.descricao_ate9, from10: r.descricao_10mais }
      : undefined;

  return {
    id: r.id,
    title: r.titulo,
    short: r.titulo_curto,
    weekdays: r.dias_semana,
    time: r.horario,
    durationMin: r.duracao_min,
    sessions: r.encontros,
    description: r.descricao,
    color: r.cor,
    sala: r.sala ?? undefined,
    startDate: r.data_inicio ?? undefined,
    ageBased: r.por_idade
      ? { baseValue: r.titulo, descriptionByAge: descricaoPorIdade }
      : undefined,
  };
}

function publicacaoDeRow(r: PublicacaoRow): ItemPublicacao {
  return {
    slug: r.slug,
    tipo: r.tipo,
    titulo: r.titulo,
    autores: r.autores,
    autorInfo: r.autor_info ?? undefined,
    ano: r.ano,
    data: r.data ?? undefined,
    categoria: r.categoria,
    areas: r.areas,
    resumo: r.resumo,
    conteudo: r.conteudo ?? undefined,
    veiculo: r.veiculo ?? undefined,
    local: r.local ?? undefined,
    doi: r.doi ?? undefined,
  };
}

// ----------------------------------------------------------------------
// Consultas
// ----------------------------------------------------------------------

/** Semestres publicados, em ordem cronológica, cada um com suas oficinas. */
export const getSemestres = cache(async (): Promise<SemestreComOficinas[]> => {
  if (!supabaseConfigurado) return [];
  const db = supabasePublico();

  const [sem, ofi] = await Promise.all([
    db.from("semestres").select("*").order("ano").order("numero"),
    db.from("oficinas").select("*").order("ordem").order("titulo"),
  ]);
  logErro("semestres", sem.error);
  logErro("oficinas", ofi.error);

  const oficinas = (ofi.data ?? []) as OficinaRow[];
  return ((sem.data ?? []) as SemestreRow[]).map((s) => ({
    ...semestreDeRow(s),
    oficinas: oficinas.filter((o) => o.semestre_id === s.id).map(oficinaDeRow),
  }));
});

export const getPublicacoes = cache(async (): Promise<ItemPublicacao[]> => {
  if (!supabaseConfigurado) return [];
  const { data, error } = await supabasePublico()
    .from("publicacoes")
    .select("*")
    .order("ano", { ascending: false })
    .order("data", { ascending: false, nullsFirst: false });
  logErro("publicacoes", error);
  return ((data ?? []) as PublicacaoRow[]).map(publicacaoDeRow);
});

export async function getPublicacao(
  slug: string,
): Promise<ItemPublicacao | undefined> {
  return (await getPublicacoes()).find((p) => p.slug === slug);
}

export const getBolsistas = cache(async (): Promise<Bolsista[]> => {
  if (!supabaseConfigurado) return [];
  const { data, error } = await supabasePublico()
    .from("bolsistas")
    .select("nome, papel, linha")
    .order("ordem")
    .order("nome");
  logErro("bolsistas", error);
  return (data ?? []) as Bolsista[];
});

export const getColaboradores = cache(async (): Promise<Colaborador[]> => {
  if (!supabaseConfigurado) return [];
  const { data, error } = await supabasePublico()
    .from("colaboradores")
    .select("nome, instituicao, area")
    .order("ordem")
    .order("nome");
  logErro("colaboradores", error);
  return (data ?? []) as Colaborador[];
});

export const getOrientacoes = cache(async (): Promise<Orientacao[]> => {
  if (!supabaseConfigurado) return [];
  const { data, error } = await supabasePublico()
    .from("orientacoes")
    .select(
      "id, estudantes, titulo, tipo, situacao, curso, instituicao, fomento, ano_inicio, ano_fim, orientador, coorientador",
    )
    .order("ordem")
    .order("ano_fim", { ascending: false, nullsFirst: false })
    .order("ano_inicio", { ascending: false, nullsFirst: false })
    .order("titulo");
  logErro("orientacoes", error);
  return (data ?? []).map((r) => ({
    id: r.id,
    estudantes: r.estudantes,
    titulo: r.titulo,
    tipo: r.tipo,
    situacao: r.situacao,
    curso: r.curso,
    instituicao: r.instituicao,
    fomento: r.fomento ?? [],
    anoInicio: r.ano_inicio,
    anoFim: r.ano_fim,
    orientador: r.orientador,
    coorientador: r.coorientador,
  }));
});
