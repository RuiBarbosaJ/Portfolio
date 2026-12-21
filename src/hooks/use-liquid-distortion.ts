"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useFinePointerMotion } from "@/hooks/use-device-capability";

/**
 * Distorção líquida monocromática no hover (desktop only).
 * Um <filter> SVG por card (feTurbulence + feDisplacementMap). O filtro só é
 * aplicado enquanto o card está "ativo" e é animado por rAF apenas nesse
 * intervalo: custo zero em repouso e em dispositivos touch.
 *
 * Curva: pulso rápido ao entrar (ondulação) → assenta num nível sutil → zera ao sair.
 */
const PEAK = 18;
const SETTLE = 5;
const PEAK_DURATION = 0.32;

export function useLiquidDistortion() {
  const enabled = useFinePointerMotion();
  const rawId = useId();
  const filterId = `liquid-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const displacementRef = useRef<SVGFEDisplacementMapElement>(null);
  const turbulenceRef = useRef<SVGFETurbulenceElement>(null);
  const frame = useRef(0);
  const motion = useRef({ scale: 0, hovering: false, sinceEnter: 0, time: 0, last: 0 });
  const [active, setActive] = useState(false);

  const run = useCallback(() => {
    cancelAnimationFrame(frame.current);
    const tick = (now: number) => {
      const m = motion.current;
      const dt = m.last ? Math.min((now - m.last) / 1000, 0.05) : 1 / 60;
      m.last = now;
      m.time += dt;
      m.sinceEnter += dt;

      const target = m.hovering ? (m.sinceEnter < PEAK_DURATION ? PEAK : SETTLE) : 0;
      m.scale += (target - m.scale) * Math.min(1, dt * 8);

      const fx = 0.006 + Math.sin(m.time * 1.4) * 0.0016;
      const fy = 0.016 + Math.cos(m.time * 1.1) * 0.003;
      displacementRef.current?.setAttribute("scale", m.scale.toFixed(2));
      turbulenceRef.current?.setAttribute("baseFrequency", `${fx.toFixed(4)} ${fy.toFixed(4)}`);

      if (!m.hovering && m.scale < 0.05) {
        m.scale = 0;
        m.last = 0;
        displacementRef.current?.setAttribute("scale", "0");
        setActive(false);
        return;
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, []);

  const onPointerEnter = useCallback(() => {
    if (!enabled) return;
    motion.current.hovering = true;
    motion.current.sinceEnter = 0;
    setActive(true);
    run();
  }, [enabled, run]);

  const onPointerLeave = useCallback(() => {
    motion.current.hovering = false;
  }, []);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  return {
    filterId,
    active: enabled && active,
    displacementRef,
    turbulenceRef,
    handlers: { onPointerEnter, onPointerLeave },
  };
}
