import type {
  ComponentPropsWithoutRef,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import Link from "next/link";

// Peças visuais do /admin (servidor). Simples de propósito: tabelas e
// formulários HTML comuns que chamam server actions.

export const inputAdmin =
  "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15";

export const botaoPrimario =
  "inline-flex items-center justify-center gap-2 rounded-md bg-brand-blue px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#001a4d] disabled:opacity-50";

export const botaoSecundario =
  "inline-flex items-center justify-center gap-2 rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:border-brand-blue hover:text-brand-blue";

export const botaoPerigo =
  "inline-flex items-center justify-center gap-2 rounded-md border border-red-200 bg-white px-3 py-1.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-50";

export function Titulo({
  children,
  acao,
  voltar,
}: {
  children: ReactNode;
  acao?: ReactNode;
  voltar?: { href: string; rotulo: string };
}) {
  return (
    <div className="mb-6">
      {voltar && (
        <Link
          href={voltar.href}
          className="mb-2 inline-block text-sm text-zinc-500 hover:text-brand-blue"
        >
          ← {voltar.rotulo}
        </Link>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          {children}
        </h1>
        {acao}
      </div>
    </div>
  );
}

export function Cartao({
  titulo,
  children,
  className = "",
}: {
  titulo?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-lg border border-zinc-200 bg-white p-5 shadow-sm ${className}`}
    >
      {titulo && (
        <h2 className="mb-4 text-base font-semibold text-zinc-900">{titulo}</h2>
      )}
      {children}
    </section>
  );
}

export function Campo({
  rotulo,
  dica,
  children,
  className = "",
}: {
  rotulo: string;
  dica?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`flex flex-col gap-1 ${className}`}>
      <span className="text-xs font-semibold uppercase tracking-wide text-zinc-600">
        {rotulo}
      </span>
      {children}
      {dica && <span className="text-xs text-zinc-500">{dica}</span>}
    </label>
  );
}

export function Entrada(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${inputAdmin} ${props.className ?? ""}`} />;
}

export function AreaTexto(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      rows={4}
      {...props}
      className={`${inputAdmin} ${props.className ?? ""}`}
    />
  );
}

export function Selecao(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`${inputAdmin} ${props.className ?? ""}`} />;
}

export function Caixa({
  rotulo,
  ...props
}: { rotulo: ReactNode } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-800">
      <input type="checkbox" className="h-4 w-4 accent-brand-blue" {...props} />
      {rotulo}
    </label>
  );
}

export function Aviso({
  tipo,
  children,
}: {
  tipo: "ok" | "erro" | "info";
  children: ReactNode;
}) {
  const cores = {
    ok: "border-green-200 bg-green-50 text-green-800",
    erro: "border-red-200 bg-red-50 text-red-800",
    info: "border-zinc-200 bg-zinc-50 text-zinc-700",
  }[tipo];
  return (
    <p role={tipo === "erro" ? "alert" : "status"} className={`mb-5 rounded-md border px-4 py-3 text-sm ${cores}`}>
      {children}
    </p>
  );
}

/** Mostra ?ok= / ?erro= que as server actions deixam na URL. */
export function AvisosDaUrl({
  busca,
}: {
  busca: Record<string, string | string[] | undefined>;
}) {
  const ok = typeof busca.ok === "string" ? busca.ok : null;
  const erro = typeof busca.erro === "string" ? busca.erro : null;
  return (
    <>
      {ok && <Aviso tipo="ok">{ok}</Aviso>}
      {erro && <Aviso tipo="erro">{erro}</Aviso>}
    </>
  );
}

export function Tabela({
  cabecalho,
  children,
  vazio,
  linhas,
}: {
  cabecalho: ReactNode[];
  children: ReactNode;
  vazio: string;
  linhas: number;
}) {
  if (linhas === 0) {
    return (
      <p className="rounded-lg border border-dashed border-zinc-300 bg-white px-4 py-10 text-center text-sm text-zinc-500">
        {vazio}
      </p>
    );
  }
  return (
    <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white shadow-sm">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase tracking-wide text-zinc-600">
          <tr>
            {cabecalho.map((c, i) => (
              <th key={i} className="px-4 py-3 font-semibold">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100">{children}</tbody>
      </table>
    </div>
  );
}

export function Celula(props: ComponentPropsWithoutRef<"td">) {
  return (
    <td {...props} className={`px-4 py-3 align-top ${props.className ?? ""}`} />
  );
}

export function Selo({
  children,
  cor = "zinc",
}: {
  children: ReactNode;
  cor?: "zinc" | "verde" | "azul" | "amarelo" | "vermelho";
}) {
  const cores = {
    zinc: "bg-zinc-100 text-zinc-700",
    verde: "bg-green-100 text-green-800",
    azul: "bg-blue-100 text-blue-800",
    amarelo: "bg-amber-100 text-amber-800",
    vermelho: "bg-red-100 text-red-800",
  }[cor];
  return (
    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${cores}`}>
      {children}
    </span>
  );
}

export function dataHora(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function dataCurta(iso: string) {
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
}
