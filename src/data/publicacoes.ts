// Tipos e utilitários de /publicacoes. Os itens ficam no Supabase
// (tabela `publicacoes`) e são cadastrados pelo /admin.
//
// A lista mistura dois tipos de item:
//   - "post": artigos e postagens no estilo blog, escritos pelos
//     bolsistas do projeto;
//   - "publicacao": produção acadêmica formal (periódico, conferência…).

export type TipoItem = "post" | "publicacao";

export type ItemPublicacao = {
  /** Slug da URL de detalhe. */
  slug: string;
  tipo: TipoItem;
  titulo: string;
  /** Bolsista(s) nos posts; pesquisadores nas publicações. */
  autores: string[];
  ano: number;
  /** Data ISO (YYYY-MM-DD). Presente nos posts; nas publicações usa-se o ano. */
  data?: string;
  categoria: string;
  areas: string[];
  resumo: string;
  /** Texto completo (parágrafos separados por linha em branco). */
  conteudo?: string;
  /** Nota sobre o autor (só posts): curso / tipo de bolsa. */
  autorInfo?: string;
  /** Só publicações: */
  veiculo?: string;
  local?: string;
  doi?: string;
};

export const CATEGORIAS_POST = [
  "Divulgação científica",
  "Tutorial",
  "Bastidores da pesquisa",
  "Evento",
  "Opinião",
] as const;

export const CATEGORIAS_PUBLICACAO = [
  "Artigo em periódico",
  "Trabalho em conferência",
  "Capítulo de livro",
  "Preprint",
] as const;

// "12 de março de 2026" a partir de uma data ISO (YYYY-MM-DD).
export function formatarData(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
