"use client";

import { useSyncExternalStore } from "react";

/**
 * Degradação em 3 níveis (ver CLAUDE.md → Orçamento de performance):
 *
 *  high   → desktop (ponteiro fino, ≥1024px, ≥6 threads, ≥4GB quando informado).
 *  medium → mobile moderno / laptops simples.
 *           Nos dois: orbe do banner em WebGL (é pequeno, a cena é a mesma) e, com ponteiro fino,
 *           Lenis.
 *  low    → sem WebGL, reduced motion, save-data, ≤2 threads ou ≤1GB:
 *           zero WebGL (fica o orbe parado do banner) e sem Lenis.
 *
 * Override para QA/debug: `?tier=high|medium|low` na URL.
 *
 * Hidratação: no servidor (e no 1º render do cliente) devolve SERVER_SNAPSHOT
 * com `ready: false` → todos os consumidores renderizam o caminho mais leve
 * e só "sobem" de nível depois de montar. Zero mismatch.
 */

export type DeviceTier = "high" | "medium" | "low";

export interface DeviceCapability {
  ready: boolean;
  tier: DeviceTier;
  webgl: boolean;
  reducedMotion: boolean;
  coarsePointer: boolean;
  /** (pointer: fine) + (hover: hover): mouse/trackpad de verdade. */
  finePointer: boolean;
  cores: number;
  memory: number | null;
  saveData: boolean;
  viewportWidth: number;
  forced: boolean;
  /** (forced-colors: active): temas de alto contraste do sistema. */
  forcedColors: boolean;
}

const SERVER_SNAPSHOT: DeviceCapability = Object.freeze({
  ready: false,
  tier: "low",
  webgl: false,
  reducedMotion: false,
  coarsePointer: false,
  finePointer: false,
  cores: 4,
  memory: null,
  saveData: false,
  viewportWidth: 1280,
  forced: false,
  forcedColors: false,
});

type NavigatorWithHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

const QUERIES = {
  reducedMotion: "(prefers-reduced-motion: reduce)",
  coarse: "(pointer: coarse)",
  fine: "(pointer: fine)",
  hover: "(hover: hover)",
  forcedColors: "(forced-colors: active)",
} as const;

let snapshot: DeviceCapability | null = null;
let webglCache: { strict: boolean; lenient: boolean } | null = null;
let bound = false;
const listeners = new Set<() => void>();

function probeWebGL(strict: boolean): boolean {
  try {
    const canvas = document.createElement("canvas");
    const attributes: WebGLContextAttributes = strict
      ? { failIfMajorPerformanceCaveat: true }
      : {};
    const gl =
      (canvas.getContext("webgl2", attributes) as WebGL2RenderingContext | null) ??
      (canvas.getContext("webgl", attributes) as WebGLRenderingContext | null);
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function detectWebGL() {
  if (!webglCache) {
    const strict = probeWebGL(true);
    webglCache = { strict, lenient: strict || probeWebGL(false) };
  }
  return webglCache;
}

function readForcedTier(): DeviceTier | null {
  try {
    const value = new URLSearchParams(window.location.search).get("tier");
    return value === "high" || value === "medium" || value === "low" ? value : null;
  } catch {
    return null;
  }
}

function compute(): DeviceCapability {
  const nav = navigator as NavigatorWithHints;
  const match = (query: string) => window.matchMedia(query).matches;

  const reducedMotion = match(QUERIES.reducedMotion);
  const coarsePointer = match(QUERIES.coarse);
  const finePointer = match(QUERIES.fine) && match(QUERIES.hover);
  const cores = nav.hardwareConcurrency || 4;
  const memory = typeof nav.deviceMemory === "number" ? nav.deviceMemory : null;
  const saveData = Boolean(nav.connection?.saveData);
  const viewportWidth = window.innerWidth;
  const forcedTier = readForcedTier();
  const gl = detectWebGL();

  let tier: DeviceTier;
  let webgl: boolean;

  if (forcedTier) {
    // QA: aceita WebGL por software (ex.: SwiftShader no headless).
    webgl = gl.lenient;
    tier = forcedTier !== "low" && !webgl ? "low" : forcedTier;
  } else {
    webgl = gl.strict;
    // O navegador arredonda a memória: 2 também é celular de 3 GB, que dá conta do orbe. Se não der,
    // o PerformanceMonitor da cena volta ao orbe parado.
    const weakHardware = cores <= 2 || (memory !== null && memory < 2);
    if (!webgl || reducedMotion || saveData || weakHardware) {
      tier = "low";
    } else if (
      finePointer &&
      !coarsePointer &&
      viewportWidth >= 1024 &&
      cores >= 6 &&
      (memory === null || memory >= 4)
    ) {
      tier = "high";
    } else {
      tier = "medium";
    }
  }

  return {
    ready: true,
    tier,
    webgl,
    reducedMotion,
    coarsePointer,
    finePointer,
    cores,
    memory,
    saveData,
    viewportWidth,
    forced: forcedTier !== null,
    forcedColors: match(QUERIES.forcedColors),
  };
}

function sameCapability(a: DeviceCapability, b: DeviceCapability): boolean {
  return (
    a.tier === b.tier &&
    a.webgl === b.webgl &&
    a.reducedMotion === b.reducedMotion &&
    a.coarsePointer === b.coarsePointer &&
    a.finePointer === b.finePointer &&
    a.forcedColors === b.forcedColors
  );
}

function bindMediaQueries() {
  if (bound) return;
  bound = true;
  const onChange = () => {
    const next = compute();
    if (snapshot && sameCapability(snapshot, next)) return;
    snapshot = next;
    for (const listener of listeners) listener();
  };
  for (const query of Object.values(QUERIES)) {
    window.matchMedia(query).addEventListener("change", onChange);
  }
}

function subscribe(listener: () => void) {
  bindMediaQueries();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): DeviceCapability {
  if (!snapshot) snapshot = compute();
  return snapshot;
}

function getServerSnapshot(): DeviceCapability {
  return SERVER_SNAPSHOT;
}

export function useDeviceCapability(): DeviceCapability {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Recursos "desktop only": cursor magnético, distorção de hover, Lenis. */
export function useFinePointerMotion(): boolean {
  const capability = useDeviceCapability();
  return capability.ready && capability.finePointer && !capability.coarsePointer && !capability.reducedMotion;
}
