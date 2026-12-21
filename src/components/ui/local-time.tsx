"use client";

import { useSyncExternalStore } from "react";
import { siteConfig } from "@/data/site-config";

const formatter = new Intl.DateTimeFormat("pt-BR", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: siteConfig.location.timezone,
});

function subscribe(listener: () => void) {
  const id = window.setInterval(listener, 15_000);
  return () => window.clearInterval(id);
}

/** Hora local de Imperatriz (BRT). Só renderiza no cliente → sem mismatch. */
export function LocalTime() {
  const time = useSyncExternalStore(
    subscribe,
    () => formatter.format(new Date()),
    () => null,
  );
  return <span suppressHydrationWarning>{time ?? "--:--"}</span>;
}
