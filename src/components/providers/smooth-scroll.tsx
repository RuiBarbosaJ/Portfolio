"use client";

import { ReactLenis, useLenis, type LenisRef } from "lenis/react";
import { useEffect, useRef } from "react";
import { useDeviceCapability } from "@/hooks/use-device-capability";
import { ensureGsap } from "@/lib/gsap";
import { registerLenis } from "@/lib/scroll";

/**
 * Lenis só em ponteiro fino (desktop/laptop) sem reduced motion.
 * Touch (pointer: coarse) mantém o scroll nativo do sistema — essencial no iOS.
 * Sincronizado ao GSAP: o ticker do GSAP dirige o Lenis (autoRaf: false) e
 * cada scroll do Lenis atualiza o ScrollTrigger.
 */
export function SmoothScroll() {
  const capability = useDeviceCapability();
  const enabled =
    capability.ready &&
    capability.finePointer &&
    !capability.coarsePointer &&
    !capability.reducedMotion &&
    capability.tier !== "low";

  return enabled ? <LenisRoot /> : null;
}

function LenisBridge() {
  const { ScrollTrigger } = ensureGsap();
  const lenis = useLenis(ScrollTrigger.update);

  useEffect(() => {
    registerLenis(lenis ?? null);
    if (lenis) ScrollTrigger.refresh();
    return () => registerLenis(null);
  }, [lenis, ScrollTrigger]);

  return null;
}

function LenisRoot() {
  const lenisRef = useRef<LenisRef>(null);

  useEffect(() => {
    const { gsap } = ensureGsap();
    const update = (time: number) => {
      lenisRef.current?.lenis?.raf(time * 1000);
    };
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(update);
      gsap.ticker.lagSmoothing(500, 33);
    };
  }, []);

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{
        autoRaf: false,
        lerp: 0.1,
        smoothWheel: true,
        // Sem offset aqui: o Lenis já desconta o scroll-padding-top do <html> (--header-offset).
        anchors: true,
        stopInertiaOnNavigate: true,
      }}
    >
      <LenisBridge />
    </ReactLenis>
  );
}
