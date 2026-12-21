"use client";

import { useSyncExternalStore } from "react";
import { MOTION_STORAGE_KEY } from "@/lib/motion-boot";

/**
 * "Pausar animações" (WCAG 2.2.2): congela tudo o que se move sozinho por mais de 5 s
 * (faixa de serviços, metal líquido, pulsos e miras). Entradas únicas não são afetadas.
 * Fonte da verdade: <html data-motion="paused">, aplicado antes da pintura por motionBootScript.
 */
const listeners = new Set<() => void>();

function readPaused(): boolean {
  return document.documentElement.dataset.motion === "paused";
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setMotionPaused(paused: boolean) {
  const root = document.documentElement;
  if (paused) root.dataset.motion = "paused";
  else delete root.dataset.motion;
  try {
    localStorage.setItem(MOTION_STORAGE_KEY, paused ? "paused" : "on");
  } catch {
    /* navegação privada sem storage: vale só nesta visita */
  }
  for (const listener of listeners) listener();
}

export function useMotionPaused(): boolean {
  return useSyncExternalStore(subscribe, readPaused, () => false);
}
