import { Fragment, type CSSProperties } from "react";
import { HeroDeck } from "@/components/sections/hero-deck";
import { HeroVisual } from "@/components/three/hero-visual";
import { LocalTime } from "@/components/ui/local-time";
import { siteConfig } from "@/data/site-config";
import { cn } from "@/lib/cn";

const HEADLINE = "Seu site não deveria parecer com o de todo mundo.";

/**
 * Headline em "escada": linhas deslocadas (md+) / alternadas (mobile).
 * A última linha ganha ecos em contorno — os "clones" de que o site foge.
 */
const LINES: ReadonlyArray<{ words: readonly string[]; className: string; echo?: boolean }> = [
  { words: ["Seu", "site", "não"], className: "" },
  { words: ["deveria", "parecer"], className: "self-end md:self-start md:ml-[1.1em]" },
  { words: ["com", "o", "de"], className: "" },
  { words: ["todo", "mundo."], className: "self-end md:self-start md:ml-[2.2em]", echo: true },
];

/** Ordem de pintura: do clone mais distante (3) ao mais próximo (1). */
const ECHOES = [3, 2, 1] as const;
/** Deslocamento (em) de cada clone: rastro que desacelera, com sobreposição. */
const ECHO_OFFSET: Record<(typeof ECHOES)[number], number> = { 1: 0.06, 2: 0.13, 3: 0.22 };

/** Quebra só entre itens ("SITES · LOJAS ONLINE ·" / "SISTEMAS SOB MEDIDA"). */
const MICRO_LABEL = ["SITES", "LOJAS ONLINE", "SISTEMAS SOB MEDIDA"] as const;

const SUBHEADLINE =
  "Projeto e desenvolvo sites, lojas online e sistemas sob medida. Estética precisa, performance real em qualquer tela e estrutura pensada para transformar visita em cliente.";

function delay(seconds: number): CSSProperties {
  return { "--d": `${seconds}s` } as CSSProperties;
}

/** Filtros dos ecos: contorno 1px (dilatação − forma) com miolo preto. */
function EchoFilters() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      {ECHOES.map((echo) => (
        <filter key={echo} id={`rb-echo-${echo}`} x="-2%" y="-10%" width="104%" height="120%" colorInterpolationFilters="sRGB">
          <feMorphology in="SourceAlpha" operator="dilate" radius="1" result="dilated" />
          <feFlood floodColor="#ffffff" floodOpacity={0.62 - echo * 0.14} result="ink" />
          <feComposite in="ink" in2="dilated" operator="in" result="rim" />
          <feFlood floodColor="#000000" result="void" />
          <feComposite in="void" in2="SourceAlpha" operator="in" result="core" />
          <feMerge>
            <feMergeNode in="rim" />
            <feMergeNode in="core" />
          </feMerge>
        </filter>
      ))}
    </svg>
  );
}

/** Moldura de visor (cantos + HUD) — mesma linguagem da mira do cursor. */
function Viewfinder() {
  const corner = "absolute size-5 border-white/45 md:size-7";
  return (
    <div
      aria-hidden="true"
      className="hero-fade pointer-events-none absolute inset-x-3 bottom-3 top-[5.25rem] sm:inset-x-5 sm:bottom-5 md:top-[6rem]"
      style={delay(0.4)}
    >
      <span className={cn(corner, "left-0 top-0 border-l border-t")} />
      <span className={cn(corner, "right-0 top-0 border-r border-t")} />
      <span className={cn(corner, "bottom-0 left-0 border-b border-l")} />
      <span className={cn(corner, "bottom-0 right-0 border-b border-r")} />

      {/* Celular deitado (≤ 30rem de altura): o HUD cobriria o micro label → some. */}
      <div className="label-mono text-legible absolute inset-x-6 top-5 hidden justify-between text-subtle md:inset-x-10 md:top-6 md:flex [@media(max-height:30rem)]:hidden!">
        <p className="flex flex-col gap-2">
          <span>RB/26 — Portfólio</span>
          {/* Telas baixas (notebooks 768–864px): a headline sobe até o HUD → só 1 linha. */}
          <span className="short:hidden">{siteConfig.location.coordinates}</span>
        </p>
        <p className="flex flex-col items-end gap-2">
          <span>{siteConfig.location.label}</span>
          <span className="short:hidden">
            <LocalTime /> BRT
          </span>
        </p>
      </div>
    </div>
  );
}

export function Hero() {
  let wordIndex = 0;

  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden"
    >
      <HeroVisual />

      {/* Scrim P&B: garante leitura do texto sobre o metal em qualquer tela */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_top,#000_0%,rgb(0_0_0/0.9)_34%,rgb(0_0_0/0.6)_54%,rgb(0_0_0/0.26)_68%,transparent_84%)] wide:bg-[linear-gradient(to_right,#000_0%,rgb(0_0_0/0.82)_30%,rgb(0_0_0/0.45)_56%,transparent_78%)]"
      />
      <div aria-hidden="true" className="bg-grid pointer-events-none absolute inset-0 -z-20 opacity-50" />

      <Viewfinder />
      <EchoFilters />

      <div className="container-x relative flex flex-1 flex-col justify-end pb-[clamp(2.25rem,6vh,4.5rem)] pt-32 lg:static lg:pl-[6.5rem]">
        {/* Mobile/tablet: horizontal acima da headline. Desktop: vertical na borda do visor. */}
        <p
          className="hero-fade label-mono text-legible flex items-center gap-3 text-fg lg:absolute lg:text-muted lg:left-12 lg:top-1/2 lg:-translate-y-1/2 lg:rotate-180 lg:whitespace-nowrap lg:[writing-mode:vertical-rl]"
          style={delay(0)}
        >
          <span aria-hidden="true" className="h-px w-8 shrink-0 bg-line-strong lg:h-8 lg:w-px" />
          <span>
            {MICRO_LABEL.map((item, index) => (
              <Fragment key={item}>
                <span className="whitespace-nowrap">
                  {item}
                  {index < MICRO_LABEL.length - 1 ? " ·" : ""}
                </span>
                {index < MICRO_LABEL.length - 1 ? " " : null}
              </Fragment>
            ))}
          </span>
        </p>

        <h1
          id="hero-title"
          aria-label={HEADLINE}
          className="text-display mt-6 flex flex-col text-[max(2rem,min(calc((100vw-2.5rem)/8.6),3.6rem))] leading-[0.9] md:text-[min(calc((100vw-5rem)/9.6),13.5svh,7.6rem)] lg:mt-0 lg:text-[min(calc((100vw-11.5rem)/9.6),13.5svh,7.6rem)]"
        >
          {LINES.map((line) => {
            const text = line.words.join(" ");
            return (
              <span
                key={text}
                aria-hidden="true"
                className={cn("relative isolate block w-fit", line.className)}
              >
                {line.echo &&
                  ECHOES.map((echo) => (
                    <span
                      key={echo}
                      className="hero-echo"
                      style={{ "--e": echo, "--o": ECHO_OFFSET[echo], filter: `url(#rb-echo-${echo})` } as CSSProperties}
                    >
                      {text}
                    </span>
                  ))}
                {line.words.map((word, index) => (
                  <Fragment key={word}>
                    <span className="hero-line">
                      <span className="hero-word" style={{ "--i": wordIndex++ } as CSSProperties}>
                        {word}
                      </span>
                    </span>
                    {index < line.words.length - 1 ? " " : null}
                  </Fragment>
                ))}
                {line.echo && (
                  <span className="hero-note hero-fade" style={delay(1.15)}>
                    <span className="label-mono text-legible text-subtle">CTRL+C · CTRL+V</span>
                    <span className="h-px w-8 bg-line-strong" />
                  </span>
                )}
              </span>
            );
          })}
        </h1>

        <p
          className="hero-fade mt-9 max-w-xl text-pretty text-[1.0625rem] leading-relaxed text-muted md:mt-12 md:text-lg"
          style={delay(0.35)}
        >
          {SUBHEADLINE}
        </p>

        {/* Ações acopladas à base do visor (painel de teclas, não botões soltos) */}
        <HeroDeck className="hero-fade mt-8 md:mt-10" style={delay(0.5)} />
      </div>
    </section>
  );
}
