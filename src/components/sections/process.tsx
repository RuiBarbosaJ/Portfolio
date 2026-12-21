"use client";

import { useEffect, useRef } from "react";
import { Reveal } from "@/components/ui/reveal";
import { processSteps } from "@/data/process";
import { ensureGsap } from "@/lib/gsap";

/**
 * Processo em 4 passos com barra de progresso ligada ao scroll (GSAP ScrollTrigger).
 * Funciona com Lenis (desktop) e com scroll nativo (touch).
 * Reduced motion: barra cheia e todos os passos ativos, sem scrub.
 */
export function Process() {
  const listRef = useRef<HTMLOListElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const list = listRef.current;
    const fill = fillRef.current;
    const counter = counterRef.current;
    if (!list || !fill || !counter) return;

    const { gsap, ScrollTrigger } = ensureGsap();
    const steps = Array.from(list.querySelectorAll<HTMLElement>("[data-step]"));
    const total = String(steps.length).padStart(2, "0");
    const setCounter = (value: number) => {
      counter.textContent = `${String(value).padStart(2, "0")} / ${total}`;
    };

    const mm = gsap.matchMedia();
    mm.add(
      {
        reduce: "(prefers-reduced-motion: reduce)",
        animate: "(prefers-reduced-motion: no-preference)",
      },
      (context) => {
        if (context.conditions?.reduce) {
          gsap.set(fill, { scaleY: 1 });
          steps.forEach((step) => step.classList.add("is-active"));
          setCounter(steps.length);
          return;
        }

        gsap.fromTo(
          fill,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: list, start: "top 62%", end: "bottom 62%", scrub: 0.4 },
          },
        );

        steps.forEach((step, index) => {
          ScrollTrigger.create({
            trigger: step,
            start: "top 62%",
            onEnter: () => {
              step.classList.add("is-active");
              setCounter(index + 1);
            },
            onLeaveBack: () => {
              step.classList.remove("is-active");
              setCounter(Math.max(index, 1));
            },
          });
        });

        return () => steps.forEach((step) => step.classList.remove("is-active"));
      },
    );

    return () => mm.revert();
  }, []);

  return (
    <section id="processo" aria-labelledby="processo-titulo" className="section-y relative border-t border-line">
      <div className="container-x grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <Reveal>
              <p className="label-mono flex items-center gap-3 text-muted">
                <span className="text-fg">03</span>
                <span aria-hidden="true" className="text-subtle">
                  {"//"}
                </span>
                <span>Processo</span>
              </p>
              <h2 id="processo-titulo" className="text-display mt-6 min-w-0 text-[clamp(2.25rem,1.2rem+4.2vw,5rem)] text-balance [overflow-wrap:anywhere]">
                Do briefing ao lançamento, sem ruído.
              </h2>
              <p className="mt-6 max-w-md text-pretty text-[1.0625rem] leading-relaxed text-muted">
                Quatro etapas claras, com aprovação sua em cada uma. Você sabe exatamente o que está sendo feito e quando.
              </p>
              <p className="label-mono mt-10 hidden text-subtle lg:block">
                Etapa <span ref={counterRef} className="text-fg">01 / 04</span>
              </p>
            </Reveal>
          </div>
        </div>

        <div className="relative lg:col-span-7">
          <div aria-hidden="true" className="absolute bottom-0 left-[0.4375rem] top-0 w-px bg-line">
            <div ref={fillRef} className="h-full w-px origin-top scale-y-0 bg-white" />
          </div>
          <ol ref={listRef}>
          {processSteps.map((step) => (
            <li
              key={step.index}
              data-step=""
              className="process-step group relative grid gap-4 border-b border-line py-10 pl-12 first:pt-2 last:border-b-0 md:pl-16"
            >
              <span
                aria-hidden="true"
                className="process-node absolute left-0 top-[2.85rem] h-[0.9375rem] w-[0.9375rem] rotate-45 border border-line-strong bg-void group-first:top-[0.85rem]"
              />
              <div className="flex items-baseline justify-between gap-6">
                <p className="font-mono text-sm text-subtle">{step.index}.</p>
                <p className="label-mono text-right text-subtle">Entrega: {step.output}</p>
              </div>
              <h3 className="process-title text-display min-w-0 text-[clamp(1.9rem,1.3rem+2vw,3.25rem)] [overflow-wrap:anywhere]">{step.title}</h3>
              <p className="process-copy max-w-xl text-pretty text-[1.0625rem] leading-relaxed">{step.description}</p>
            </li>
          ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
