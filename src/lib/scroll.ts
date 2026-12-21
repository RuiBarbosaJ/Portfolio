"use client";

import type Lenis from "lenis";

/**
 * Registro da instância do Lenis (existe só no Tier High/Medium com ponteiro fino).
 * Em touch / reduced motion o scroll é 100% nativo.
 */
let lenisInstance: Lenis | null = null;

export function registerLenis(instance: Lenis | null) {
  lenisInstance = instance;
}

export function getLenis(): Lenis | null {
  return lenisInstance;
}

function headerOffset(): number {
  const value = getComputedStyle(document.documentElement).getPropertyValue("--header-offset");
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const parsed = parseFloat(value);
  return Number.isFinite(parsed) ? parsed * rem : 88;
}

/** Scroll programático consistente (Lenis quando ativo, nativo caso contrário). */
export function scrollToTarget(target: string | HTMLElement, options?: { focus?: boolean }) {
  const element =
    typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
  if (!element) return;

  const lenis = getLenis();

  if (lenis) {
    // O Lenis desconta sozinho o scroll-padding-top do <html> (= --header-offset).
    lenis.scrollTo(element, { duration: 1.2 });
  } else {
    // window.scrollTo com coordenada não aplica scroll-padding: desconta o header aqui.
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const top = element.getBoundingClientRect().top + window.scrollY - headerOffset();
    window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  }

  if (options?.focus) {
    element.focus({ preventScroll: true });
  }
}
