import type { Metadata } from "next";

import { CalendarioSemestres } from "@/components/oficinas/CalendarioSemestres";
import { EnrollmentLayout } from "@/components/oficinas/EnrollmentLayout";
import { CalendarIcon } from "@/components/ui/icons";
import { getSemestres } from "@/lib/data/publico";

export const metadata: Metadata = {
  title: "Calendário de Oficinas",
  description:
    "Agenda de todos os encontros das oficinas do Projeto IDEIA, semana a semana, por ano e semestre.",
};

// Conteúdo do banco: refaz a página a cada 5 min (o admin revalida na hora).
export const revalidate = 300;

export default async function CalendarioPage() {
  const semestres = await getSemestres();

  return (
    <EnrollmentLayout
      maxWidth="1080px"
      tag={
        <>
          <CalendarIcon className="h-3.5 w-3.5" /> Agenda das oficinas
        </>
      }
      title="Calendário de Oficinas"
      intro="Todos os encontros de todas as oficinas do Projeto IDEIA, semana a semana. Escolha o ano e o semestre."
    >
      <CalendarioSemestres semestres={semestres} />
    </EnrollmentLayout>
  );
}
