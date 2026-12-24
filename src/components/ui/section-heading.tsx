import type { ReactNode } from "react";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/cn";

interface SectionHeadingProps {
  index: string;
  label: string;
  title: ReactNode;
  intro?: ReactNode;
  id?: string;
  className?: string;
}

export function SectionHeading({ index, label, title, intro, id, className }: SectionHeadingProps) {
  return (
    <header className={cn("grid gap-5 lg:grid-cols-12 lg:items-end lg:gap-8", className)}>
      <Reveal className="min-w-0 lg:col-span-7">
        <p className="label-mono flex flex-wrap items-center gap-x-3 text-muted">
          <span className="text-fg">{index}</span>
          <span aria-hidden="true" className="text-subtle">
            {"//"}
          </span>
          <span>{label}</span>
        </p>
        <h2
          id={id}
          className="text-display mt-6 text-[clamp(2.25rem,1.2rem+4.2vw,5rem)] text-balance"
        >
          {title}
        </h2>
      </Reveal>
      {intro ? (
        <Reveal delay={0.1} className="min-w-0 lg:col-span-5 lg:pb-2">
          <p className="max-w-md text-pretty text-[1.0625rem] leading-relaxed text-muted">{intro}</p>
        </Reveal>
      ) : null}
    </header>
  );
}
