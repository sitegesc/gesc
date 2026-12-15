import type { Metadata } from "next";

import { EnrollmentLayout } from "@/components/oficinas/EnrollmentLayout";
import { InscricaoPaisForm } from "@/components/oficinas/InscricaoPaisForm";
import { GraduationIcon } from "@/components/ui/icons";
import { getSemestres } from "@/lib/data/publico";

export const metadata: Metadata = {
  title: "Inscrição em Oficinas",
  description:
    "Formulário para pais e responsáveis inscreverem a criança nas oficinas do Projeto IDEIA.",
};

// Conteúdo do banco: refaz a página a cada 5 min (o admin revalida na hora).
export const revalidate = 300;

export default async function InscricaoPaisPage() {
  const abertos = (await getSemestres()).filter((s) => s.inscricoesAbertas);

  return (
    <EnrollmentLayout
      tag={
        <>
          <GraduationIcon className="h-3.5 w-3.5" />{" "}
          {abertos.length > 0 ? "Inscrições abertas" : "Inscrições fechadas"}
        </>
      }
      title="Inscrição em Oficinas"
      intro="Preencha o formulário abaixo para inscrever a criança em uma ou mais oficinas do Projeto IDEIA. Os dados serão usados apenas para organizar as turmas e entrar em contato com você."
    >
      <InscricaoPaisForm semestres={abertos} />
    </EnrollmentLayout>
  );
}
