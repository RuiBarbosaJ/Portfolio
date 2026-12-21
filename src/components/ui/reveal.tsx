"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** Distância vertical inicial em px. */
  y?: number;
  as?: "div" | "li" | "header" | "p";
}

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

/**
 * Reveal de seção: apenas transform + opacity, dispara 1× ao entrar na viewport.
 * MotionConfig reducedMotion="user" remove o deslocamento automaticamente.
 * `data-reveal` permite o override <noscript> do layout (conteúdo nunca some).
 */
export function Reveal({ children, className, delay = 0, y = 28, as = "div" }: RevealProps) {
  const Component = motion[as];
  return (
    <Component
      data-reveal=""
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.9, ease: EASE_OUT_EXPO, delay }}
    >
      {children}
    </Component>
  );
}
