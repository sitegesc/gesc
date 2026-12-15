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
import { CATEGORIAS_POST, CATEGORIAS_PUBLICACAO } from "@/data/publicacoes";
import { exigirAdmin } from "@/lib/admin/auth";

import { apagarPublicacao, salvarPublicacao } from "../actions";

export const metadata = { title: "Publicação" };

export default async function PublicacaoAdmin({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { supabase } = await exigirAdmin();
  const { slug } = await params;
  const busca = await searchParams;
  const nova = slug === "nova";

  let p: Record<string, unknown> | null = null;
  if (!nova) {
    const { data } = await supabase.from("publicacoes").select("*").eq("slug", slug).maybeSingle();
    if (!data) notFound();
    p = data;
  }
  const v = <T,>(campo: string, padrao: T): T => (p?.[campo] as T) ?? padrao;

  return (
    <>
      <Titulo voltar={{ href: "/admin/publicacoes", rotulo: "Publicações" }}>
        {nova ? "Nova publicação" : v("titulo", "")}
      </Titulo>
      <AvisosDaUrl busca={busca} />

      <form action={salvarPublicacao.bind(null, nova ? null : slug)} className="space-y-6">
        <Cartao>
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo rotulo="Título" className="sm:col-span-2">
              <Entrada name="titulo" defaultValue={v("titulo", "")} required maxLength={250} />
            </Campo>
            <Campo rotulo="Tipo">
              <Selecao name="tipo" defaultValue={v("tipo", "post")}>
                <option value="post">Post (blog dos bolsistas)</option>
                <option value="publicacao">Publicação acadêmica</option>
              </Selecao>
            </Campo>
            <Campo rotulo="Categoria">
              <Entrada name="categoria" list="categorias" defaultValue={v("categoria", "")} required />
              <datalist id="categorias">
                {[...CATEGORIAS_POST, ...CATEGORIAS_PUBLICACAO].map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </Campo>
            <Campo rotulo="Data" dica="Para posts. Publicações podem ter só o ano.">
              <Entrada name="data" type="date" defaultValue={v("data", "")} />
            </Campo>
            <Campo rotulo="Ano" dica="Em branco = ano da data.">
              <Entrada name="ano" type="number" min={1900} max={2100} defaultValue={v("ano", "")} />
            </Campo>
            <Campo rotulo="Identificador na URL (slug)" dica="Em branco = gerado do título." className="sm:col-span-2">
              <Entrada name="slug" defaultValue={nova ? "" : slug} pattern="[a-z0-9-]*" maxLength={80} />
            </Campo>
          </div>
        </Cartao>

        <Cartao titulo="Autoria">
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo rotulo="Autores" dica="Um por linha.">
              <AreaTexto name="autores" rows={3} defaultValue={v<string[]>("autores", []).join("\n")} required />
            </Campo>
            <Campo rotulo="Sobre o autor (posts)" dica="Ex: Bolsista de Iniciação Científica — Sistemas de Informação">
              <AreaTexto name="autor_info" rows={3} defaultValue={v("autor_info", "")} />
            </Campo>
          </div>
        </Cartao>

        <Cartao titulo="Texto">
          <div className="grid gap-4">
            <Campo rotulo="Resumo">
              <AreaTexto name="resumo" rows={3} defaultValue={v("resumo", "")} required />
            </Campo>
            <Campo rotulo="Texto completo" dica="Opcional. Separe parágrafos com uma linha em branco.">
              <AreaTexto name="conteudo" rows={14} defaultValue={v("conteudo", "")} />
            </Campo>
            <Campo rotulo="Áreas" dica="Uma por linha (usadas para sugerir relacionados).">
              <AreaTexto name="areas" rows={3} defaultValue={v<string[]>("areas", []).join("\n")} />
            </Campo>
          </div>
        </Cartao>

        <Cartao titulo="Dados da publicação acadêmica">
          <div className="grid gap-4 sm:grid-cols-3">
            <Campo rotulo="Veículo (revista, conferência…)">
              <Entrada name="veiculo" defaultValue={v("veiculo", "")} />
            </Campo>
            <Campo rotulo="Local">
              <Entrada name="local" defaultValue={v("local", "")} />
            </Campo>
            <Campo rotulo="DOI" dica="Só o código, ex: 10.1000/xyz123">
              <Entrada name="doi" defaultValue={v("doi", "")} />
            </Campo>
          </div>
        </Cartao>

        <div className="flex flex-wrap items-center gap-6">
          <Caixa name="publicado" defaultChecked={v("publicado", false)} rotulo="Publicada (aparece no site)" />
          <BotaoSalvar className={botaoPrimario}>Salvar</BotaoSalvar>
        </div>
      </form>

      {!nova && (
        <form action={apagarPublicacao.bind(null, slug)} className="mt-8 border-t border-zinc-200 pt-6">
          <BotaoConfirmar className={botaoPerigo} mensagem="Apagar esta publicação?">
            Apagar publicação
          </BotaoConfirmar>
        </form>
      )}
    </>
  );
}
