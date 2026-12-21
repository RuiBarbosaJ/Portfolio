import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { services, type Service } from "@/data/services";
import { cn } from "@/lib/cn";
import { ServiceActions } from "./service-actions";
import { SiteBlueprint } from "./site-blueprint";

const SPAN: Record<Service["size"], string> = {
  flagship: "lg:col-span-3",
  wide: "lg:col-span-2",
  regular: "lg:col-span-1",
};

function Deliverables({ items, className }: { items: readonly string[]; className?: string }) {
  return (
    <ul className={cn("flex flex-wrap gap-2", className)}>
      {items.map((item) => (
        <li
          key={item}
          className="border border-line px-2.5 py-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-muted"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

function FlagshipCard({ service }: { service: Service }) {
  const Icon = service.icon;
  return (
    <article
      aria-labelledby={`servico-${service.id}`}
      className="group relative grid min-w-0 overflow-hidden bg-void lg:grid-cols-12"
    >
      <div className="relative z-10 flex min-w-0 flex-col p-6 sm:p-10 lg:col-span-7 lg:p-14">
        <div className="flex items-center justify-between gap-4">
          <span className="label-mono inline-flex items-center gap-2 border border-line-strong px-3 py-1.5 text-fg">
            <span className="h-1.5 w-1.5 rounded-full bg-white" aria-hidden="true" />
            Serviço principal
          </span>
          <span className="font-mono text-xs text-subtle">S/01</span>
        </div>
        <Icon size={28} strokeWidth={1.5} aria-hidden="true" className="mt-10 text-fg" />
        <h3
          id={`servico-${service.id}`}
          className="text-display mt-6 max-w-[16ch] text-[clamp(2rem,1.1rem+3.2vw,4rem)] text-balance [overflow-wrap:anywhere]"
        >
          {service.title}
        </h3>
        <p className="mt-6 max-w-lg text-pretty text-[1.0625rem] leading-relaxed text-muted md:text-lg">
          {service.description}
        </p>
        <Deliverables items={service.deliverables} className="mt-8" />
        <div className="mt-10">
          <ServiceActions
            serviceId={service.id}
            serviceTitle={service.title}
            whatsappMessage={service.whatsappMessage}
            emphasis
          />
        </div>
      </div>
      <div className="relative min-h-[16rem] border-t border-line lg:col-span-5 lg:min-h-0 lg:border-l lg:border-t-0">
        <SiteBlueprint />
      </div>
    </article>
  );
}

function ServiceCard({ service, index }: { service: Service; index: number }) {
  const Icon = service.icon;
  return (
    <article
      aria-labelledby={`servico-${service.id}`}
      className={cn(
        "group relative flex min-w-0 flex-col overflow-hidden bg-void p-6 transition-colors duration-500 hover:bg-surface sm:p-8",
        SPAN[service.size],
      )}
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-white transition-transform duration-700 ease-out-expo group-hover:scale-x-100"
      />
      <div className="flex items-center justify-between">
        <Icon
          size={24}
          strokeWidth={1.5}
          aria-hidden="true"
          className="text-fg transition-transform duration-500 group-hover:-rotate-6"
        />
        <span className="font-mono text-xs text-subtle">S/{String(index + 1).padStart(2, "0")}</span>
      </div>
      <h3
        id={`servico-${service.id}`}
        className={cn(
          "text-display mt-10 text-balance [overflow-wrap:anywhere]",
          service.size === "wide" ? "text-[clamp(1.75rem,1.2rem+1.6vw,2.75rem)]" : "text-[clamp(1.5rem,1.2rem+0.9vw,2rem)]",
        )}
      >
        {service.title}
      </h3>
      <p className="mt-4 max-w-md text-pretty leading-relaxed text-muted">{service.description}</p>
      <Deliverables items={service.deliverables} className="mt-6" />
      <div className="mt-auto pt-10">
        <ServiceActions
          serviceId={service.id}
          serviceTitle={service.title}
          whatsappMessage={service.whatsappMessage}
        />
      </div>
    </article>
  );
}

export function Services() {
  const [flagship, ...rest] = services;

  return (
    <section id="servicos" aria-labelledby="servicos-titulo" className="section-y relative">
      <div className="container-x">
        <SectionHeading
          id="servicos-titulo"
          index="01"
          label="Serviços"
          title="Estrutura digital feita para vender."
          intro="Cada projeto nasce do zero: nada de template ou tema pronto. Você recebe um produto desenhado para a sua marca e construído para carregar rápido em qualquer tela."
        />

        <Reveal className="mt-14 md:mt-20">
          <div className="grid gap-px border border-line bg-line lg:grid-cols-3">
            {flagship ? (
              <div className="lg:col-span-3">
                <FlagshipCard service={flagship} />
              </div>
            ) : null}
            {rest.map((service, index) => (
              <ServiceCard key={service.id} service={service} index={index + 1} />
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
