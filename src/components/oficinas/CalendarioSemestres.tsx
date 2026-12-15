"use client";

import { useMemo, useState } from "react";

import type { SemestreComOficinas } from "@/data/oficinas";
import { buildSchedule, isoKey } from "@/lib/calendario";

import { CalendarioOficinas } from "./CalendarioOficinas";

// Escolha de ano → semestre (1 ou 2) e o calendário do semestre escolhido.
// Começa no semestre em andamento (o último que já começou) ou, se nenhum
// começou ainda, no primeiro. A `key` reinicia o calendário na troca.

function semestreInicial(semestres: SemestreComOficinas[]) {
  const hoje = isoKey(new Date());
  const iniciados = semestres.filter((s) => s.dataInicio <= hoje);
  return iniciados[iniciados.length - 1] ?? semestres[0];
}

const pill = (ativo: boolean) =>
  `rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${
    ativo
      ? "border-brand-blue bg-brand-blue text-white"
      : "border-[#d0d7e2] bg-white text-brand-blue hover:border-brand-blue"
  }`;

export function CalendarioSemestres({
  semestres,
}: {
  /** Em ordem cronológica (ano, número). */
  semestres: SemestreComOficinas[];
}) {
  const [ativoId, setAtivoId] = useState<string | undefined>(
    () => semestreInicial(semestres)?.id,
  );
  const ativo = semestres.find((s) => s.id === ativoId) ?? semestres[0];

  const anos = useMemo(
    () => [...new Set(semestres.map((s) => s.ano))],
    [semestres],
  );

  const agenda = useMemo(
    () =>
      ativo ? buildSchedule(ativo.oficinas, ativo.dataInicio, ativo.sala) : null,
    [ativo],
  );

  if (!ativo || !agenda) {
    return (
      <p className="rounded-lg border border-[#e6e6e6] bg-[#fafafa] px-5 py-8 text-center text-sm text-[#666]">
        O calendário de oficinas ainda não foi publicado. Volte em breve!
      </p>
    );
  }

  const doAno = semestres.filter((s) => s.ano === ativo.ano);

  function escolherAno(ano: number) {
    const mesmoNumero = semestres.find(
      (s) => s.ano === ano && s.numero === ativo.numero,
    );
    setAtivoId((mesmoNumero ?? semestres.find((s) => s.ano === ano))?.id);
  }

  return (
    <div>
      <div className="mb-5 flex flex-col items-center gap-3">
        {anos.length > 1 && (
          <div
            role="tablist"
            aria-label="Ano"
            className="flex flex-wrap justify-center gap-2"
          >
            {anos.map((ano) => (
              <button
                key={ano}
                type="button"
                role="tab"
                aria-selected={ano === ativo.ano}
                onClick={() => escolherAno(ano)}
                className={pill(ano === ativo.ano)}
              >
                {ano}
              </button>
            ))}
          </div>
        )}

        <div
          role="tablist"
          aria-label="Semestre"
          className="flex flex-wrap justify-center gap-2"
        >
          {doAno.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={s.id === ativo.id}
              onClick={() => setAtivoId(s.id)}
              className={pill(s.id === ativo.id)}
            >
              {s.numero}º semestre {anos.length > 1 ? "" : `de ${s.ano}`}
            </button>
          ))}
        </div>
      </div>

      {agenda.sessions.length === 0 ? (
        <p className="rounded-lg border border-[#e6e6e6] bg-[#fafafa] px-5 py-8 text-center text-sm text-[#666]">
          As oficinas do semestre {ativo.rotulo} ainda não foram cadastradas.
        </p>
      ) : (
        <CalendarioOficinas
          key={ativo.id}
          sessions={agenda.sessions}
          legend={agenda.legend}
        />
      )}
    </div>
  );
}
