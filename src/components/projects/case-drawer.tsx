"use client";

import { ArrowUpRight, X } from "lucide-react";
import Image from "next/image";
import { Fragment, useEffect, useRef, useState, type SyntheticEvent } from "react";
import { WhatsAppIcon } from "@/components/icons/brand-icons";
import { ButtonLabel } from "@/components/ui/button-label";
import type { Project } from "@/data/projects";
import { briefingStore } from "@/lib/briefing-store";
import { getLenis, scrollToTarget } from "@/lib/scroll";
import { whatsappUrl } from "@/lib/whatsapp";
import { ProjectCover } from "./project-cover";
import { NewTabHint } from "@/components/ui/new-tab-hint";

/** Endereço sem o protocolo; se não couber na linha, quebra antes de um ponto (loja / .com.br). */
function LinkHost({ url }: { url: string }) {
  const [first, ...rest] = url.replace(/^https?:\/\/|\/$/g, "").split(/(?=\.)/);
  return (
    <span>
      {first}
      {rest.map((part, index) => (
        <Fragment key={index}>
          <wbr />
          {part}
        </Fragment>
      ))}
    </span>
  );
}

interface CaseDrawerProps {
  project: Project | null;
  number: string;
  onClose: () => void;
}

/**
 * Drawer do case em <dialog> nativo: foco preso, Esc, fundo inerte e
 * top-layer de graça. Fechamento animado via CSS (data-closing).
 */
export function CaseDrawer({ project, number, onClose }: CaseDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const afterClose = useRef<(() => void) | null>(null);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !project) return;
    returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!dialog.open) dialog.showModal();
    // Foco inicial no título (o showModal() focaria o painel rolável, sem nome acessível).
    dialog.querySelector<HTMLElement>("#case-titulo")?.focus({ preventScroll: true });
    getLenis()?.stop();
    return () => {
      getLenis()?.start();
    };
  }, [project]);

  // Garante o fechamento mesmo se a animação não disparar (ex.: aba em segundo plano).
  useEffect(() => {
    if (!closing) return;
    const timer = window.setTimeout(() => dialogRef.current?.close(), 450);
    return () => window.clearTimeout(timer);
  }, [closing]);

  const requestClose = () => setClosing(true);

  const handleClose = () => {
    setClosing(false);
    onClose();
    const next = afterClose.current;
    afterClose.current = null;
    if (next) {
      window.setTimeout(next, 60);
    } else {
      returnFocus.current?.focus({ preventScroll: true });
    }
  };

  const handleAnimationEnd = (event: SyntheticEvent<HTMLDivElement>) => {
    if (closing && event.target === event.currentTarget) dialogRef.current?.close();
  };

  const wantSimilar = () => {
    if (!project) return;
    for (const serviceId of project.relatedServices) briefingStore.selectService(serviceId);
    afterClose.current = () => {
      scrollToTarget("#orcamento");
      // Sem isso o <dialog> devolveria o foco ao card, lá em cima, fora da tela.
      document.getElementById("configurador-titulo")?.focus({ preventScroll: true });
    };
    dialogRef.current?.close();
  };

  const demoMessage = project
    ? (project.ask?.message ?? `Olá, Rui! Vi o case *${project.title}* no seu site e quero uma demonstração.`)
    : "";

  return (
    <dialog
      ref={dialogRef}
      className="case-dialog"
      data-closing={closing ? "true" : undefined}
      aria-labelledby="case-titulo"
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      onClose={handleClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
    >
      {project ? (
        <div
          className="case-panel ml-auto flex h-full w-full max-w-2xl flex-col overflow-y-auto overscroll-contain border-l border-line bg-abyss"
          data-lenis-prevent=""
          onAnimationEnd={handleAnimationEnd}
        >
          <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-abyss px-fit-5 py-3 sm:px-8">
            <p className="label-mono text-muted">
              Case {number} <span className="text-subtle">{"//"}</span> {project.category}
            </p>
            <button
              type="button"
              onClick={requestClose}
              className="touch-target inline-flex items-center justify-center border border-line text-fg transition-colors duration-300 hover:border-white"
              aria-label="Fechar case"
            >
              <X size={20} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>

          <div className="px-fit-5 pb-12 pt-6 sm:px-8">
            <ProjectCover
              project={project}
              number={number}
              sizes="(min-width: 672px) 640px, 100vw"
              color={Boolean(project.gallery)}
            />

            <h2
              id="case-titulo"
              tabIndex={-1}
              className="text-display mt-8 text-[clamp(2.25rem,1.4rem+3vw,3.75rem)] [overflow-wrap:anywhere] focus:outline-none"
            >
              {project.title}
            </h2>
            <p className="mt-4 text-pretty text-[1.0625rem] leading-relaxed text-muted">{project.summary}</p>

            {project.gallery?.map((group) => (
              <section key={group.title} aria-label={`Peças para ${group.title}`} className="mt-8">
                <h3 className="label-mono text-subtle">{group.title}</h3>
                <ul className="mt-3 grid gap-3">
                  {group.images.map((image) => (
                    <li key={image.src}>
                      {/* Em cores (exceção ao P&B, pedido do Rui): nas peças de design a cor é parte do trabalho. WebP leve direto do /public, sem gastar a cota de otimização da Vercel. */}
                      <Image {...image} alt={image.alt} unoptimized className="h-auto w-full" />
                    </li>
                  ))}
                </ul>
              </section>
            ))}

            <dl className="mt-8 grid gap-px border border-line bg-line">
              {[
                ["Desafio", project.challenge],
                ["Solução", project.solution],
                ["Resultado", project.result],
              ].map(([term, description]) => (
                <div key={term} className="grid gap-2 bg-abyss p-fit-5 sm:grid-cols-[8rem_1fr] sm:gap-6">
                  <dt className="label-mono pt-1 text-subtle">{term}</dt>
                  <dd className="text-pretty leading-relaxed text-fg">{description}</dd>
                </div>
              ))}
            </dl>

            {project.stack.length > 0 ? (
              <div className="mt-8">
                <p className="label-mono text-subtle">Stack</p>
                <ul className="list-inline mt-3 font-mono text-[0.75rem] uppercase leading-relaxed tracking-[0.1em] text-muted">
                  {project.stack.map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="mt-8">
              <p className="label-mono text-subtle">{project.inDevelopment ? "Situação" : project.ask ? "WhatsApp" : "Link"}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                {project.link ? (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-ghost"
                  >
                    <LinkHost url={project.link} />
                    <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
                    <NewTabHint />
                  </a>
                ) : project.inDevelopment ? (
                  <p className="text-fg">Em construção</p>
                ) : (
                  <a
                    href={whatsappUrl(demoMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-ghost"
                  >
                    <WhatsAppIcon size={16} />
                    {project.ask?.label ?? "Pedir demonstração"}
                    <NewTabHint />
                  </a>
                )}
              </div>
            </div>

            <div className="mt-12 border-t border-line pt-8">
              <h3 className="text-display text-[clamp(1.5rem,1.2rem+1vw,2rem)]">Quer um projeto nesse nível?</h3>
              <button type="button" onClick={wantSimilar} className="btn btn-primary btn-lg mt-6 w-full sm:w-auto">
                <ButtonLabel>Quero um projeto assim</ButtonLabel>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
