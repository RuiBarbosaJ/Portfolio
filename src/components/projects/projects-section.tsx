"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { WhatsAppIcon } from "@/components/icons/brand-icons";
import { SectionHeading } from "@/components/ui/section-heading";
import { projectFilters, projects, type Project, type ProjectFilter } from "@/data/projects";
import { useLiquidDistortion } from "@/hooks/use-liquid-distortion";
import { caseStore, useOpenCase } from "@/lib/case-store";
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

function ProjectCard({ project }: { project: Project }) {
  const { filterId, active, displacementRef, turbulenceRef, handlers } = useLiquidDistortion();
  const number = projectNumber(project);
  const demoMessage =
    project.ask?.message ?? `Olá, Rui! Vi o case *${project.title}* no seu site e quero uma demonstração.`;

  return (
    <motion.li
      layout
      className="min-w-0"
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.25 } }}
      transition={{ duration: 0.7, ease: EASE }}
    >
      <article id={`case-${project.slug}`} className="group relative flex h-full flex-col" {...handlers}>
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

        <p className="label-mono mt-6 text-subtle">
          {number} <span aria-hidden="true">—</span> {project.category}
        </p>
        <h3 className="text-display mt-2 text-[clamp(1.85rem,1.3rem+1.6vw,2.9rem)] md:mt-3">
          <button
            type="button"
            onClick={() => caseStore.open(project.slug)}
            data-cursor="VER CASE"
            data-cursor-frame={`case-${project.slug}`}
            aria-haspopup="dialog"
            className="inline-flex min-h-11 max-w-full items-center text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-1 focus-visible:after:outline-offset-4 focus-visible:after:outline-white"
          >
            <span className="roll">
              <span>{project.title}</span>
              <span aria-hidden="true">{project.title}</span>
            </span>
            <span className="sr-only">: ver case</span>
          </button>
        </h3>

        <p className="mt-3 max-w-xl text-pretty leading-relaxed text-muted">{project.summary}</p>
        {project.stack.length > 0 ? (
          <p className="label-mono mt-4 text-subtle">{project.stack.slice(0, 3).join(" · ")}</p>
        ) : null}

        {/* As duas ações sempre no mesmo lugar: lado a lado e no pé do card, alinhadas com o vizinho.
            "Ver case" é o próprio card (o botão do título cobre a área toda): aqui é só o desenho, e o
            clique atravessa. */}
        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-4">
          <span
            aria-hidden="true"
            className="label-mono inline-flex min-h-11 shrink-0 items-center gap-2 border border-line-strong px-3 text-fg transition-colors duration-500 group-hover:border-white"
          >
            Ver case
            <ArrowRight
              size={14}
              strokeWidth={1.5}
              className="transition-transform duration-500 group-hover:translate-x-0.5"
            />
          </span>
          {project.link ? (
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="label-mono relative z-10 inline-flex min-h-11 items-center gap-2 text-fg underline decoration-line-strong underline-offset-[6px] transition-colors duration-300 hover:decoration-white"
            >
              Visitar projeto
              <span className="sr-only"> {project.title}</span>
              <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
              <NewTabHint />
            </a>
          ) : project.inDevelopment ? (
            <span className="label-mono inline-flex min-h-11 items-center text-muted">Em construção</span>
          ) : (
            <a
              href={whatsappUrl(demoMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="label-mono relative z-10 inline-flex min-h-11 items-center gap-2 text-fg underline decoration-line-strong underline-offset-[6px] transition-colors duration-300 hover:decoration-white"
            >
              <WhatsAppIcon size={14} />
              {project.ask?.label ?? (
                <>
                  Pedir demonstração<span className="sr-only"> de {project.title}</span>
                </>
              )}
              <NewTabHint />
            </a>
          )}
        </div>
      </article>
    </motion.li>
  );
}

/** Fecha a grade: linha inteira com projetos em número par; com ímpar, ocupa a vaga ao lado do último. */
function NextProjectCard({ fillsRow }: { fillsRow: boolean }) {
  return (
    <motion.li layout className={cn("min-w-0", fillsRow && "md:col-span-2")} transition={{ duration: 0.7, ease: EASE }}>
      <a
        href="#orcamento"
        data-cursor="ORÇAMENTO"
        onClick={(event) => {
          event.preventDefault();
          scrollToTarget("#orcamento");
        }}
        className={cn(
          "group relative flex flex-col gap-8 overflow-hidden border border-dashed border-line-strong p-fit-5 transition-colors duration-500 hover:border-white hover:bg-surface sm:p-10 md:justify-between",
          fillsRow ? "md:flex-row md:items-center" : "md:h-full",
        )}
      >
        <div>
          <p className="label-mono text-subtle">Próximo case</p>
          <p className="text-display mt-4 text-[clamp(1.85rem,1.2rem+2.2vw,3.25rem)] text-balance">
            Seu projeto pode ser o próximo.
          </p>
        </div>
        <span className={cn("btn btn-primary btn-lg self-start", fillsRow && "md:self-auto")}>
          Pedir orçamento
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
  const openSlug = useOpenCase();
  const selected = projects.find((project) => project.slug === openSlug) ?? null;

  const visible = filter === "all" ? projects : projects.filter((project) => project.filters.includes(filter));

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

        <div role="group" aria-label="Filtrar projetos por categoria" className="mt-8 flex flex-wrap gap-2 md:mt-14">
          {projectFilters.map((item) => {
            const pressed = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={pressed}
                onClick={() => setFilter(item.id)}
                className={cn(
                  "inline-flex min-h-11 items-center border px-4 text-[0.9rem] transition-colors duration-300",
                  pressed
                    ? "border-white bg-white text-black"
                    : "border-line text-muted hover:border-line-strong hover:text-fg",
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <motion.ul layout className="mt-8 grid gap-x-8 gap-y-12 md:mt-12 md:grid-cols-2 md:gap-y-16">
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
            <NextProjectCard key="next" fillsRow={visible.length % 2 === 0} />
          </AnimatePresence>
        </motion.ul>
      </div>

      <CaseDrawer
        project={selected}
        number={selected ? projectNumber(selected) : ""}
        onClose={caseStore.close}
      />
    </section>
  );
}
