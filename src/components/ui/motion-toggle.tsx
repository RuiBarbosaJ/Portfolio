"use client";

import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/cn";
import { setMotionPaused, useMotionPaused } from "@/lib/motion-preference";

interface MotionToggleProps {
  /** "key": tecla quadrada só com ícone (header desktop). "row": linha com rótulo (menu mobile). */
  variant?: "key" | "row";
  /** Na variante "key", inclua a classe de display (ex.: "hidden lg:inline-flex"). */
  className?: string;
}

/**
 * Tecla "Pausar animações" (WCAG 2.2.2). Pressionada = acesa (fundo branco), como as
 * teclas do painel do hero. O nome acessível é fixo; o estado vai em aria-pressed.
 */
export function MotionToggle({ variant = "key", className }: MotionToggleProps) {
  const paused = useMotionPaused();
  const Icon = paused ? Play : Pause;

  if (variant === "row") {
    return (
      <button
        type="button"
        aria-pressed={paused}
        onClick={() => setMotionPaused(!paused)}
        className={cn("motion-toggle btn btn-wrap w-full justify-between", className)}
      >
        <span>Pausar animações</span>
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="label-mono text-[0.625rem]">
            {paused ? "Pausadas" : "Ativas"}
          </span>
          <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={paused}
      aria-label="Pausar animações"
      title={paused ? "Retomar animações" : "Pausar animações"}
      data-cursor={paused ? "ANIMAR" : "PAUSAR"}
      onClick={() => setMotionPaused(!paused)}
      // cn() não faz merge: o display vem só de um lugar (padrão inline-flex, ou o do className).
      className={cn("motion-toggle touch-target items-center justify-center", className ?? "inline-flex")}
    >
      <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
    </button>
  );
}
