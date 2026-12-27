"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { useWide } from "@/hooks/use-wide";

interface JourneyFoldProps {
  title: string;
  meta: string;
  startOpen?: boolean;
  children: ReactNode;
}

/**
 * Passagem com texto. No celular e no tablet fica à vista o cargo e o lugar, e o que ela somou abre ao
 * tocar: tudo aberto, a seção passava de 3 telas. No computador está tudo aberto, sem botão.
 */
export function JourneyFold({ title, meta, startOpen = false, children }: JourneyFoldProps) {
  const id = useId();
  const wide = useWide();
  const detail = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(startOpen);
  const state = open ? "" : undefined;

  const toggle = () => {
    setOpen(!open);
    // Linha tocada no pé da tela: rola só o que faltar para o texto aparecer inteiro.
    if (!open) requestAnimationFrame(() => detail.current?.scrollIntoView({ block: "nearest" }));
  };

  return (
    <>
      <div data-open={state} className="journey-head">
        <p className="text-base text-fg [overflow-wrap:anywhere]">
          {wide ? (
            title
          ) : (
            <button type="button" onClick={toggle} aria-expanded={open} aria-controls={id} className="fold-toggle">
              {title}
            </button>
          )}
        </p>
        <span aria-hidden="true" className="fold-sign" />
        <JourneyMeta>{meta}</JourneyMeta>
      </div>
      <div ref={detail} id={id} data-open={state} className="journey-detail">
        {children}
      </div>
    </>
  );
}

/** Contexto da passagem, em mono (projeto, empresas, escola). O "·" nunca abre a 2ª linha. */
export function JourneyMeta({ children }: { children: string }) {
  return (
    <p className="label-mono col-span-full mt-1.5 text-balance text-[0.6875rem] text-subtle">
      {children.replaceAll(" · ", "\u00a0· ")}
    </p>
  );
}
