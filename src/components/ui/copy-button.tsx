"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

async function copyText(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // cai para o método legado abaixo
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

interface CopyButtonProps {
  value: string;
  label?: string;
  className?: string;
}

/** Copia em 1 clique com feedback acessível (aria-live). */
export function CopyButton({ value, label, className }: CopyButtonProps) {
  const [state, setState] = useState<"idle" | "copied" | "error">("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onClick = async () => {
    const ok = await copyText(value);
    setState(ok ? "copied" : "error");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2200);
  };

  return (
    <button
      type="button"
      onClick={onClick}
      data-cursor="COPIAR"
      className={cn(
        "group block min-h-11 w-full min-w-0 border border-line px-fit-4 py-3 text-left transition-colors duration-300 hover:border-line-strong",
        className,
      )}
    >
      {/* "Copiar" divide a linha com o rótulo: o valor fica com a largura toda e não quebra no meio */}
      <span className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <span className="label-mono text-subtle">{label ?? "E-mail"}</span>
        <span className="flex items-center gap-2 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-muted group-hover:text-fg">
          {state === "copied" ? (
            <Check size={16} strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <Copy size={16} strokeWidth={1.5} aria-hidden="true" />
          )}
          <span aria-live="polite">
            {state === "copied" ? "Copiado" : state === "error" ? "Copie manualmente" : "Copiar"}
          </span>
        </span>
      </span>
      <span className="mt-1 block text-[0.95rem] text-fg [overflow-wrap:anywhere]">{value}</span>
    </button>
  );
}
