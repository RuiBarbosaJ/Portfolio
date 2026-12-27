"use client";

import { useSyncExternalStore } from "react";

/** Computador: seções em colunas, com tudo à vista. Mesmo corte de `min-width: 64rem` no globals.css. */
const WIDE = "(min-width: 64rem)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** true do computador para cima; false no celular, no tablet em pé e no HTML do servidor. */
export function useWide(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(WIDE).matches,
    () => false,
  );
}
