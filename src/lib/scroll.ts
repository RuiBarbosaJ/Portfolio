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

/** Altura reservada ao header fixo (--header-offset), em px. */
export function headerOffset(): number {
  const value = getComputedStyle(document.documentElement).getPropertyValue("--header-offset");
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const parsed = parseFloat(value);
  return Number.isFinite(parsed) ? parsed * rem : 88;
}

/**
 * Antes de rolar até um destino da página (chame no próprio clique).
 * - Com o Lenis: acerta a posição dele. Quem clica por leitor de tela ou voz faz o navegador rolar
 *   até o botão e clicar em seguida; o Lenis só saberia disso no próximo quadro e pararia antes.
 * - Nativo (celular), destino longe: pula para uma tela de distância e deixa só o fim deslizar. Do
 *   cartão ao formulário são ~9 mil px, e a viagem inteira levava mais de 2 s.
 */
export function prepareScroll(element: Element) {
  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(window.scrollY, { immediate: true });
    return;
  }
  const distance = element.getBoundingClientRect().top;
  const screen = window.innerHeight;
  if (Math.abs(distance) < screen * 2) return;
  window.scrollBy({ top: distance - Math.sign(distance) * screen, behavior: "instant" });
}

/** Scroll programático consistente (Lenis quando ativo, nativo caso contrário). */
export function scrollToTarget(target: string | HTMLElement, options?: { focus?: boolean }) {
  const element =
    typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
  if (!element) return;

  const lenis = getLenis();
  prepareScroll(element);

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
