import { Configurator } from "@/components/contact/configurator";
import { DirectContact } from "@/components/contact/direct-contact";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";

export function Contact() {
  return (
    <section id="orcamento" aria-labelledby="orcamento-titulo" className="section-y relative border-t border-line">
      <div className="container-x">
        <SectionHeading
          id="orcamento-titulo"
          index="04"
          label="Orçamento"
          title="Vamos tirar seu projeto do papel."
          intro="Monte seu briefing em quatro passos rápidos — leva menos de um minuto. Ele chega organizado e eu respondo pessoalmente com os próximos passos."
        />

        <Reveal className="mt-14 md:mt-20">
          <div className="grid gap-px border border-line bg-line lg:grid-cols-12">
            <div className="relative min-w-0 bg-void lg:col-span-8">
              <Configurator />
            </div>
            <aside aria-label="Contato direto" className="min-w-0 bg-void lg:col-span-4">
              <DirectContact />
            </aside>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
