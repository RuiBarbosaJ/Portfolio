import { Configurator } from "@/components/contact/configurator";
import { DirectContact } from "@/components/contact/direct-contact";
import { SectionHeading } from "@/components/ui/section-heading";

export function Contact() {
  return (
    <section id="contato" aria-labelledby="contato-titulo" className="section-y relative border-t border-line">
      <div className="container-x">
        <SectionHeading
          id="contato-titulo"
          index="04"
          label="Orçamento"
          title="Vamos tirar seu projeto do papel."
          intro="Monte seu pedido em três passos rápidos — leva menos de um minuto. Ele chega organizado e eu respondo pessoalmente com os próximos passos."
        />

        {/* Sem <Reveal>: é destino de âncora. Precisa estar pronto na chegada, e o deslocamento da
            entrada (28px) fazia a rolagem parar com o topo do cartão atrás do menu. */}
        <div className="mt-10 grid gap-px border border-line bg-line md:mt-16 lg:grid-cols-12">
          {/* Destino de todo "Pedir orçamento": cai direto nas opções (na seção, a tela mostrava só o título). */}
          <div
            id="orcamento"
            role="group"
            aria-labelledby="configurador-titulo"
            className="relative min-w-0 bg-void lg:col-span-8"
          >
            <Configurator />
          </div>
          <aside aria-label="Contato direto" className="min-w-0 bg-void lg:col-span-4">
            <DirectContact />
          </aside>
        </div>
      </div>
    </section>
  );
}
