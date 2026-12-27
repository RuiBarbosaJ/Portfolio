"use client";

import { ArrowRight, Check } from "lucide-react";
import { useInView } from "motion/react";
import { useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { projects } from "@/data/projects";
import { services, type Service, type ServiceId } from "@/data/services";
import { caseStore } from "@/lib/case-store";
import { ServiceActions } from "./service-actions";
import { ServiceDrawing } from "./service-drawing";

/** Lista à esquerda e detalhe à direita, lado a lado. Mesmo corte do `.service-index` no globals.css. */
const WIDE = "(min-width: 64rem)";

function subscribeWide(onChange: () => void) {
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function useWide(): boolean {
  return useSyncExternalStore(
    subscribeWide,
    () => window.matchMedia(WIDE).matches,
    () => false,
  );
}

/** O desenho faz a cena uma vez, quando aparece na tela, e descansa. */
function ServiceFigure({ id }: { id: ServiceId }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.5 });
  return (
    <div ref={ref} data-play={seen ? "" : undefined}>
      <ServiceDrawing id={id} />
    </div>
  );
}

/** Projetos prontos que mostram o serviço (os 2 primeiros: cabem numa linha); o nome abre o case ali mesmo. */
function InPractice({ service }: { service: Service }) {
  const cases = projects
    .filter((project) => !project.inDevelopment && project.relatedServices.includes(service.id))
    .slice(0, 2);
  if (cases.length === 0 && !service.example) return null;

  if (cases.length === 0) {
    return (
      <p className="text-[0.9375rem] leading-relaxed text-muted">
        Na prática: <span className="text-fg">{service.example}</span>
      </p>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-x-4 text-[0.9375rem]">
      <p id={`servico-${service.id}-pratica`} className="text-muted">
        Na prática:
      </p>
      <ul aria-labelledby={`servico-${service.id}-pratica`} className="contents">
        {cases.map((project) => (
          <li key={project.slug} className="min-w-0">
            <button
              type="button"
              onClick={() => caseStore.open(project.slug)}
              data-cursor="VER CASE"
              aria-haspopup="dialog"
              className="inline-flex min-h-11 max-w-full items-center text-left text-fg underline decoration-line-strong underline-offset-[6px] transition-colors duration-300 hover:decoration-white"
            >
              {project.title}
              <span className="sr-only">: ver case</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

interface ServiceEntryProps {
  service: Service;
  open: boolean;
  /** No computador há sempre um serviço aberto: o ativo não fecha. */
  locked: boolean;
  onToggle: () => void;
}

function ServiceEntry({ service, open, locked, onToggle }: ServiceEntryProps) {
  const base = `servico-${service.id}`;
  const state = open ? "" : undefined;

  return (
    <>
      <div id={`${base}-linha`} data-open={state} className="service-row group">
        <div className="min-w-0 flex-1">
          <h3 id={base} className="text-display text-[clamp(min(1.375rem,11.25vw),6.4vw,1.625rem)] leading-[1.05] xl:text-[2rem]">
            <button
              type="button"
              onClick={onToggle}
              aria-expanded={open}
              aria-controls={`${base}-detalhe`}
              aria-describedby={`${base}-frase`}
              aria-disabled={locked || undefined}
              data-cursor={open ? undefined : "VER SERVIÇO"}
              data-cursor-frame={`${base}-linha`}
              className="service-toggle"
            >
              {service.title}
            </button>
          </h3>
          <p id={`${base}-frase`} className="service-quote">
            “{service.quote}”
          </p>
        </div>
        <span aria-hidden="true" className="service-sign" />
        <ArrowRight aria-hidden="true" size={24} strokeWidth={1.5} className="service-arrow" />
      </div>

      <article id={`${base}-detalhe`} aria-labelledby={base} data-open={state} className="service-panel">
        <div className="service-figure">{open ? <ServiceFigure id={service.id} /> : null}</div>
        <div className="service-details">
          <p className="max-w-lg text-pretty text-[1.0625rem] leading-relaxed text-muted">
            {service.description}
          </p>
          <ul className="service-list grid content-start gap-2.5 text-[0.9375rem] leading-snug text-fg">
            {service.deliverables.map((item) => (
              <li key={item} className="flex min-w-0 gap-3">
                <Check size={16} strokeWidth={1.5} aria-hidden="true" className="mt-0.5 shrink-0" />
                <span className="min-w-0 text-pretty">{item}</span>
              </li>
            ))}
          </ul>
          <div className="service-practice">
            <InPractice service={service} />
          </div>
          <div className="service-cta">
            <ServiceActions
              serviceId={service.id}
              serviceTitle={service.title}
              whatsappMessage={service.whatsappMessage}
            />
          </div>
        </div>
      </article>
    </>
  );
}

/**
 * Lista de serviços: nome + a frase do cliente em cada linha, detalhe ao tocar.
 * - Celular e tablet: o detalhe abre embaixo da linha tocada; abrir um não fecha o outro (nada acima do
 *   dedo muda de lugar).
 * - Computador: um serviço por vez, no painel ao lado; a seção não muda de altura.
 */
export function ServiceIndex() {
  const first = services[0]!.id;
  const wide = useWide();
  const [current, setCurrent] = useState<ServiceId>(first);
  const [opened, setOpened] = useState<readonly ServiceId[]>([first]);

  const toggle = (id: ServiceId) => {
    if (wide) {
      setCurrent(id);
      setOpened([id]);
    } else if (opened.includes(id)) {
      setOpened(opened.filter((item) => item !== id));
    } else {
      setCurrent(id);
      setOpened([...opened, id]);
      // Linha tocada no pé da tela: rola só o que faltar para o desenho aparecer inteiro.
      requestAnimationFrame(() => {
        document.querySelector(`#servico-${id}-detalhe > .service-figure`)?.scrollIntoView({ block: "nearest" });
      });
    }
  };

  return (
    <div className="service-index" style={{ "--rows": services.length } as CSSProperties}>
      {services.map((service) => {
        const open = wide ? service.id === current : opened.includes(service.id);
        return (
          <ServiceEntry
            key={service.id}
            service={service}
            open={open}
            locked={wide && open}
            onToggle={() => toggle(service.id)}
          />
        );
      })}
    </div>
  );
}
