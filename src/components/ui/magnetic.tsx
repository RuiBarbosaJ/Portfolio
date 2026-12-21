"use client";

import { motion, useSpring } from "motion/react";
import { useRef, type PointerEvent, type ReactNode } from "react";
import { useFinePointerMotion } from "@/hooks/use-device-capability";

interface MagneticProps {
  children: ReactNode;
  /** Classes do wrapper. Sem valor → `inline-flex`. Com valor, inclua o display (ex.: "hidden xs:inline-flex"). */
  /** Fração do deslocamento do ponteiro aplicada ao elemento (0–1). */
  strength?: number;
  className?: string;
}

const SPRING = { stiffness: 260, damping: 18, mass: 0.45 };

/**
 * Atração magnética (desktop only). Em touch / reduced motion é um wrapper
 * inerte: nenhum listener, nenhum transform.
 */
export function Magnetic({ children, strength = 0.3, className }: MagneticProps) {
  const enabled = useFinePointerMotion();
  const rect = useRef<DOMRect | null>(null);
  const x = useSpring(0, SPRING);
  const y = useSpring(0, SPRING);

  if (!enabled) {
    return <span className={className ?? "inline-flex"}>{children}</span>;
  }

  const onPointerEnter = (event: PointerEvent<HTMLSpanElement>) => {
    rect.current = event.currentTarget.getBoundingClientRect();
  };
  const onPointerMove = (event: PointerEvent<HTMLSpanElement>) => {
    const box = rect.current ?? event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - (box.left + box.width / 2)) * strength);
    y.set((event.clientY - (box.top + box.height / 2)) * strength);
  };
  const onPointerLeave = () => {
    rect.current = null;
    x.set(0);
    y.set(0);
  };

  return (
    <motion.span
      className={className ?? "inline-flex"}
      style={{ x, y }}
      onPointerEnter={onPointerEnter}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      {children}
    </motion.span>
  );
}
