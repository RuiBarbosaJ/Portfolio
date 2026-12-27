"use client";

import { useSyncExternalStore } from "react";

/**
 * Case aberto no drawer. A página tem um drawer só (seção Projetos) e mais de um lugar que o abre: os
 * cartões de projeto e o "Na prática" dos serviços.
 */
let openSlug: string | null = null;
const listeners = new Set<() => void>();

function set(slug: string | null) {
  if (slug === openSlug) return;
  openSlug = slug;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const caseStore = {
  open: (slug: string) => set(slug),
  close: () => set(null),
};

export function useOpenCase(): string | null {
  return useSyncExternalStore(
    subscribe,
    () => openSlug,
    () => null,
  );
}
