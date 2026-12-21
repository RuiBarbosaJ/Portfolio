"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { WhatsAppIcon } from "@/components/icons/brand-icons";
import { SectionHeading } from "@/components/ui/section-heading";
import { projectFilters, projects, type Project, type ProjectFilter } from "@/data/projects";
import { useLiquidDistortion } from "@/hooks/use-liquid-distortion";
import { cn } from "@/lib/cn";
import { scrollToTarget } from "@/lib/scroll";
import { whatsappUrl } from "@/lib/whatsapp";
import { CaseDrawer } from "./case-drawer";
import { ProjectCover } from "./project-cover";
import { NewTabHint } from "@/components/ui/new-tab-hint";

const EASE = [0.16, 1, 0.3, 1] as const;

function projectNumber(project: Project): string {
  return String(projects.indexOf(project) + 1).padStart(2, "0");
}

function ProjectCard({ project, onOpen }: { project: Project; onOpen: (project: Project) => void }) {
  const { filterId, active, displacementRef, turbulenceRef, handlers } = useLiquidDistortion();
  const number = projectNumber(project);
  const demoMessage = `Olá, Rui! Vi o case *${project.title}* no seu site e quero uma demonstração.`;

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.25 } }}
      transition={{ duration: 0.7, ease: EASE }}
    >
      <article id={`case-${project.slug}`} className="group relative" {...handlers}>
        <svg aria-hidden="true" width="0" height="0" className="absolute">
          <filter id={filterId} x="-6%" y="-6%" width="112%" height="112%" colorInterpolationFilters="sRGB">
            <feTurbulence
              ref={turbulenceRef}
              type="fractalNoise"
              baseFrequency="0.006 0.016"
              numOctaves={2}
              seed={7}
              result="noise"
            />
            <feDisplacementMap
              ref={displacementRef}
              in="SourceGraphic"
              in2="noise"
              scale={0}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </svg>

        <ProjectCover project={project} number={number} filterId={filterId} distort={active} />

        <div className="mt-6 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            <p className="label-mono text-subtle">
              {number} <span aria-hidden="true">—</span> {project.category}
            </p>
            <h3 className="text-display mt-3 text-[clamp(1.85rem,1.3rem+1.6vw,2.9rem)]">
              <button
                type="button"
                onClick={() => onOpen(project)}
                data-cursor="VER CASE"
                data-cursor-frame={`case-${project.slug}`}
                aria-haspopup="dialog"
                className="inline-flex min-h-11 items-center text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-1 focus-visible:after:outline-offset-4 focus-visible:after:outline-white"
              >
                <span className="roll">
                  <span>{project.title}</span>
                  <span aria-hidden="true">{project.title}</span>
                </span>
                <span className="sr-only">: ver case</span>
              </button>
            </h3>
          </div>
          <span
            aria-hidden="true"
            className="label-mono mt-1 inline-flex min-h-11 shrink-0 items-center gap-2 border border-line px-3 text-muted transition-colors duration-500 group-hover:border-white group-hover:text-fg"
          >
            Ver case
            <ArrowUpRight
              size={14}
              strokeWidth={1.5}
              className="transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </span>
        </div>

        <p className="mt-4 max-w-xl text-pretty leading-relaxed text-muted">{project.summary}</p>

        <div className="relative z-10 mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
          {project.link ? (
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="label-mono inline-flex min-h-11 items-center gap-2 text-fg underline decoration-line-strong underline-offset-[6px] transition-colors duration-300 hover:decoration-white"
            >
              Visitar projeto
              <span className="sr-only"> {project.title}</span>
              <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
              <NewTabHint />
            </a>
          ) : (
            <a
              href={whatsappUrl(demoMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="label-mono inline-flex min-h-11 items-center gap-2 text-fg underline decoration-line-strong underline-offset-[6px] transition-colors duration-300 hover:decoration-white"
            >
              <WhatsAppIcon size={14} />
              Solicitar demonstração
              <span className="sr-only"> de {project.title}</span>
              <NewTabHint />
            </a>
          )}
          <span className="label-mono text-subtle">{project.stack.slice(0, 3).join(" · ")}</span>
        </div>
      </article>
    </motion.li>
  );
}

function NextProjectCard() {
  return (
    <motion.li layout className="md:col-span-2" transition={{ duration: 0.7, ease: EASE }}>
      <a
        href="#orcamento"
        data-cursor="ORÇAMENTO"
        onClick={(event) => {
          event.preventDefault();
          scrollToTarget("#orcamento");
        }}
        className="group relative flex flex-col gap-8 overflow-hidden border border-dashed border-line-strong p-6 transition-colors duration-500 hover:border-white hover:bg-surface sm:p-10 md:flex-row md:items-center md:justify-between"
      >
        <div>
          <p className="label-mono text-subtle">
            {String(projects.length + 1).padStart(2, "0")} — Próximo case
          </p>
          <p className="text-display mt-4 text-[clamp(1.85rem,1.2rem+2.2vw,3.25rem)] text-balance">
            Seu projeto pode ser o próximo.
          </p>
        </div>
        <span className="btn btn-primary btn-lg shrink-0 self-start md:self-auto">
          Solicitar orçamento
          <ArrowRight
            size={16}
            strokeWidth={1.5}
            aria-hidden="true"
            className="transition-transform duration-500 group-hover:translate-x-1"
          />
        </span>
      </a>
    </motion.li>
  );
}

export function ProjectsSection() {
  const [filter, setFilter] = useState<"all" | ProjectFilter>("all");
  const [selected, setSelected] = useState<Project | null>(null);

  const visible = filter === "all" ? projects : projects.filter((project) => project.filters.includes(filter));
  const countFor = (id: "all" | ProjectFilter) =>
    id === "all" ? projects.length : projects.filter((project) => project.filters.includes(id)).length;

  return (
    <section id="projetos" aria-labelledby="projetos-titulo" className="section-y relative border-t border-line">
      <div className="container-x">
        <SectionHeading
          id="projetos-titulo"
          index="02"
          label="Projetos"
          title="Produtos reais, rodando em produção."
          intro="Lojas, plataformas e automações que resolvem problemas de negócio de verdade. Abra cada case para ver desafio, solução e stack."
        />

        <div role="group" aria-label="Filtrar projetos por categoria" className="mt-12 flex flex-wrap gap-2 md:mt-16">
          {projectFilters.map((item) => {
            const pressed = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={pressed}
                onClick={() => setFilter(item.id)}
                className={cn(
                  "inline-flex min-h-11 items-center gap-3 border px-4 text-[0.9rem] transition-colors duration-300",
                  pressed
                    ? "border-white bg-white text-black"
                    : "border-line text-muted hover:border-line-strong hover:text-fg",
                )}
              >
                {item.label}
                <span className={cn("font-mono text-[0.6875rem]", pressed ? "text-black/60" : "text-subtle")}>
                  {String(countFor(item.id)).padStart(2, "0")}
                </span>
              </button>
            );
          })}
        </div>

        <motion.ul layout className="mt-10 grid gap-x-8 gap-y-16 md:mt-14 md:grid-cols-2">
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map((project) => (
              <ProjectCard key={project.slug} project={project} onOpen={setSelected} />
            ))}
            <NextProjectCard key="next" />
          </AnimatePresence>
        </motion.ul>
      </div>

      <CaseDrawer
        project={selected}
        number={selected ? projectNumber(selected) : ""}
        onClose={() => setSelected(null)}
      />
    </section>
  );
}
