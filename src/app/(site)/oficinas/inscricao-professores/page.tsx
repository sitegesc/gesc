import type { Metadata } from "next";

import { EnrollmentLayout } from "@/components/oficinas/EnrollmentLayout";
import { InscricaoProfessoresForm } from "@/components/oficinas/InscricaoProfessoresForm";
import { GraduationIcon } from "@/components/ui/icons";
import { getSemestres } from "@/lib/data/publico";

export const metadata: Metadata = {
  title: "Inscrição para Aplicar Oficina",
  description:
    "Formulário para professores e alunos se inscreverem como aplicadores de uma oficina do Projeto IDEIA.",
};

// Conteúdo do banco: refaz a página a cada 5 min (o admin revalida na hora).
export const revalidate = 300;

export default async function InscricaoProfessoresPage() {
  const abertos = (await getSemestres())
    .filter((s) => s.propostasAbertas)
    .map((s) => ({
      id: s.id,
      ano: s.ano,
      numero: s.numero,
      rotulo: s.rotulo,
      dataInicio: s.dataInicio,
      sala: s.sala,
      inscricoesAbertas: s.inscricoesAbertas,
      propostasAbertas: s.propostasAbertas,
    }));

  return (
    <EnrollmentLayout
      tag={
        <>
          <GraduationIcon className="h-3.5 w-3.5" />{" "}
          {abertos.length > 0 ? "Inscrições abertas" : "Inscrições fechadas"}
        </>
      }
      title="Inscrição para Aplicação de Oficina"
      intro="Preencha o formulário abaixo para se inscrever como aplicador(a) de uma oficina do Projeto IDEIA. Os dados serão usados para organizar a agenda e entrar em contato com você."
    >
      <InscricaoProfessoresForm semestres={abertos} />
    </EnrollmentLayout>
  );
}
