import type { Metadata } from "next";

import { PublicacoesLista } from "@/components/publicacoes/PublicacoesLista";
import { PageHeader } from "@/components/ui/PageHeader";
import { getPublicacoes } from "@/lib/data/publico";

export const metadata: Metadata = {
  title: "Publicações",
  description:
    "Artigos e postagens dos bolsistas do projeto e a produção acadêmica do Grupo de Engenharia de Sistemas Complexos (GESC) — FT-UNICAMP.",
};

// Conteúdo do banco: refaz a página a cada 5 min (o admin revalida na hora).
export const revalidate = 300;

export default async function PublicacoesPage() {
  const itens = await getPublicacoes();

  return (
    <main className="flex-1 font-[family-name:'Segoe_UI',Tahoma,Geneva,Verdana,sans-serif]">
      <div className="mx-auto max-w-[1040px] px-5 py-12 sm:py-16">
        <PageHeader highlight="Publicações" title="">
          Artigos e postagens escritos pelos bolsistas do projeto, ao lado da
          produção acadêmica do GESC.
        </PageHeader>

        {itens.length > 0 ? (
          <PublicacoesLista itens={itens} />
        ) : (
          <p className="rounded-md border border-[#e6e6e6] bg-[#fafafa] px-4 py-8 text-center text-sm text-[#777]">
            Ainda não há publicações por aqui. Volte em breve!
          </p>
        )}
      </div>
    </main>
  );
}
