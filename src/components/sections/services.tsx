import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { ServiceIndex } from "./service-index";

export function Services() {
  return (
    <section id="servicos" aria-labelledby="servicos-titulo" className="section-y relative">
      <div className="container-x">
        <SectionHeading
          id="servicos-titulo"
          index="01"
          label="Serviços"
          title="Estrutura digital feita para vender."
          intro="Ache a frase que parece com a sua e veja o que eu entrego. Tudo nasce do zero, sem template, e abre rápido em qualquer tela."
        />
        <Reveal className="mt-10 md:mt-16">
          <ServiceIndex />
        </Reveal>
      </div>
    </section>
  );
}
