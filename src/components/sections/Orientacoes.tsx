import {
  ORDEM_TIPOS,
  TIPOS_ORIENTACAO,
  type Orientacao,
} from "@/data/equipe";

// Orientações do grupo (IC, IC no ensino médio, mestrado…) na página
// /equipe: primeiro as em andamento, depois as concluídas, por tipo.

function periodo(o: Orientacao): string | null {
  if (o.situacao === "concluida") return o.anoFim ? `Concluída em ${o.anoFim}` : "Concluída";
  return o.anoInicio ? `Desde ${o.anoInicio}` : null;
}

function Item({ o }: { o: Orientacao }) {
  const detalhes = [o.curso, o.instituicao, o.fomento.length ? o.fomento.join(", ") : null, periodo(o)].filter(
    Boolean,
  );
  const orientacao = [
    o.orientador ? `Orientação: ${o.orientador}` : null,
    o.coorientador ? `Coorientação: ${o.coorientador}` : null,
  ].filter(Boolean);

  return (
    <li className="rounded-xl border border-[#eee] bg-white p-4 shadow-[0_4px_16px_rgba(0,0,0,0.04)]">
      <h4 className="text-[0.92rem] font-bold leading-snug text-[#222]">{o.titulo}</h4>
      <p className="mt-1 text-[0.85rem] font-semibold text-brand-blue">
        {o.estudantes.join(", ")}
      </p>
      {detalhes.length > 0 && (
        <p className="mt-0.5 text-[0.78rem] text-[#777]">{detalhes.join(" · ")}</p>
      )}
      {orientacao.length > 0 && (
        <p className="mt-0.5 text-[0.75rem] italic text-[#999]">{orientacao.join(" · ")}</p>
      )}
    </li>
  );
}

function Grupo({ titulo, itens }: { titulo: string; itens: Orientacao[] }) {
  if (itens.length === 0) return null;
  return (
    <div className="mt-8 first:mt-0">
      <h3 className="mb-4 text-[0.8rem] font-bold uppercase tracking-[0.1em] text-brand-red">
        {titulo}
      </h3>
      {ORDEM_TIPOS.map((tipo) => {
        const doTipo = itens.filter((o) => o.tipo === tipo);
        if (doTipo.length === 0) return null;
        return (
          <div key={tipo} className="mb-6 last:mb-0">
            <p className="mb-2 text-[0.85rem] font-semibold text-[#444]">
              {TIPOS_ORIENTACAO[tipo]}{" "}
              <span className="font-normal text-[#999]">({doTipo.length})</span>
            </p>
            <ul className="grid gap-3 sm:grid-cols-2">
              {doTipo.map((o) => (
                <Item key={o.id} o={o} />
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

export function Orientacoes({
  orientacoes,
  h2Class,
}: {
  orientacoes: Orientacao[];
  h2Class: string;
}) {
  if (orientacoes.length === 0) return null;
  return (
    <section className="mt-16">
      <h2 className={h2Class}>Orientações</h2>
      <Grupo titulo="Em andamento" itens={orientacoes.filter((o) => o.situacao === "andamento")} />
      <Grupo titulo="Concluídas" itens={orientacoes.filter((o) => o.situacao === "concluida")} />
    </section>
  );
}
