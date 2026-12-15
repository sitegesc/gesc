import { AreasAtuacao } from "@/components/sections/AreasAtuacao";
import { Coordenadores } from "@/components/sections/Coordenadores";
import { Equipe } from "@/components/sections/Equipe";
import { Hero } from "@/components/sections/Hero";
import { Noticias } from "@/components/sections/Noticias";
import { Partners } from "@/components/sections/Partners";
import { PortalIntro } from "@/components/sections/PortalIntro";

// Conteúdo do banco: refaz a página a cada 5 min (o admin revalida na hora).
export const revalidate = 300;

export default function Home() {
  return (
    <main className="flex-1">
      <Hero />
      <Partners />
      <PortalIntro />
      <AreasAtuacao />
      <Coordenadores />
      <Equipe />
      <Noticias />
    </main>
  );
}
