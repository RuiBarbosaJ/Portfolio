"use client";

import { useEffect, useRef } from "react";
import { useDeviceCapability, useFinePointerMotion } from "@/hooks/use-device-capability";

/**
 * Cursor "Target Lock" — assinatura de interação do site (desktop only).
 *
 * - Núcleo: ponto de precisão colado ao ponteiro (zero atraso).
 * - Retícula: 4 colchetes de mira, cada um com mola própria → deformam no
 *   movimento rápido e "travam" no contorno de links, botões e cards.
 * - HUD: coordenadas ao vivo; etiqueta contextual via `data-cursor="VER CASE"`.
 *   `data-cursor-frame="<id>"` trava a mira em outro elemento (ex.: card inteiro).
 * - Clique: pulso de radar em losango.
 * - Top layer (Popover API): continua visível sobre <dialog> modal.
 *
 * Performance: só transform/opacity, zero re-render React por frame, rAF dorme
 * quando as molas assentam. Nunca monta em touch nem com reduced motion.
 */

const TARGETS = "a[href], button:not(:disabled), [role='button'], label.chip, summary, [data-cursor]";
const TEXT_INPUTS =
  "input:not([type='checkbox']):not([type='radio']):not([type='button']):not([type='submit']), textarea, select, [contenteditable='true']";

const CORNERS = ["tl", "tr", "bl", "br"] as const;
type Corner = (typeof CORNERS)[number];
type Mode = "idle" | "lock" | "text";

/** Alvos grandes (cards): a etiqueta acompanha o ponteiro em vez do canto. */
const LARGE_WIDTH = 420;
const LARGE_HEIGHT = 240;
/** Mantém o rAF acordado após atividade (molas de botões magnéticos, scroll). */
const LOCK_AWAKE_MS = 700;
/** Passo fixo da física das molas (s). */
const SUBSTEP = 1 / 120;

interface Spring {
  x: number;
  y: number;
  vx: number;
  vy: number;
  k: number;
}

function stepSpring(spring: Spring, tx: number, ty: number, dt: number, zeta = 0.74): number {
  const damping = 2 * Math.sqrt(spring.k) * zeta;
  spring.vx += (spring.k * (tx - spring.x) - damping * spring.vx) * dt;
  spring.vy += (spring.k * (ty - spring.y) - damping * spring.vy) * dt;
  spring.x += spring.vx * dt;
  spring.y += spring.vy * dt;
  return Math.abs(tx - spring.x) + Math.abs(ty - spring.y) + (Math.abs(spring.vx) + Math.abs(spring.vy)) * 0.02;
}

export function CustomCursor() {
  const enabled = useFinePointerMotion();
  // Alto contraste (forced-colors) repinta fundos e bordas: a mira sumiria e o
  // ponteiro nativo já estaria oculto. Nesse modo, fica só o cursor do sistema.
  const { forcedColors } = useDeviceCapability();
  if (!enabled || forcedColors) return null;
  return <TargetLockCursor />;
}

function TargetLockCursor() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const html = document.documentElement;

    const pick = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector);
    const dot = pick("[data-el='dot']");
    const readout = pick("[data-el='readout']");
    const tag = pick("[data-el='tag']");
    const ping = pick("[data-el='ping']");
    const cornerEls = Object.fromEntries(
      CORNERS.map((corner) => [corner, pick(`[data-c='${corner}']`)]),
    ) as Record<Corner, HTMLElement | null>;
    if (!dot || !readout || !tag || !ping || CORNERS.some((corner) => !cornerEls[corner])) return;

    // Top layer: acima de qualquer <dialog> modal. Sem suporte → cursor nativo.
    const topLayer = typeof root.showPopover === "function";
    if (!topLayer) return;
    const raise = () => {
      try {
        if (root.matches(":popover-open")) root.hidePopover();
        root.showPopover();
      } catch {
        /* documento em transição: ignora */
      }
    };
    raise();
    html.classList.add("has-custom-cursor");

    const springs: Record<Corner, Spring> = {
      tl: { x: -100, y: -100, vx: 0, vy: 0, k: 560 },
      tr: { x: -100, y: -100, vx: 0, vy: 0, k: 470 },
      bl: { x: -100, y: -100, vx: 0, vy: 0, k: 420 },
      br: { x: -100, y: -100, vx: 0, vy: 0, k: 510 },
    };
    const tagSpring: Spring = { x: -100, y: -100, vx: 0, vy: 0, k: 640 };

    const state = {
      px: -100,
      py: -100,
      visible: false,
      mode: "idle" as Mode,
      frame: null as HTMLElement | null,
      label: "",
      large: false,
      pressed: false,
      lastActivity: 0,
      needsHitTest: false,
      raf: 0,
      last: 0,
      readoutText: "",
    };

    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const snapPx = (value: number) => Math.round(value * dpr) / dpr;

    const cornerTargets = (): Record<Corner, [number, number]> => {
      if (state.mode === "lock" && state.frame?.isConnected) {
        const rect = state.frame.getBoundingClientRect();
        const pad = state.pressed ? 3 : state.large ? 10 : 7;
        return {
          tl: [rect.left - pad, rect.top - pad],
          tr: [rect.right + pad, rect.top - pad],
          bl: [rect.left - pad, rect.bottom + pad],
          br: [rect.right + pad, rect.bottom + pad],
        };
      }
      const half = state.pressed ? 9 : 14;
      return {
        tl: [state.px - half, state.py - half],
        tr: [state.px + half, state.py - half],
        bl: [state.px - half, state.py + half],
        br: [state.px + half, state.py + half],
      };
    };

    const setMode = (mode: Mode, frame: HTMLElement | null = null, label = "") => {
      const sameLock = mode === "lock" && frame === state.frame && label === state.label;
      if (mode === state.mode && (mode !== "lock" || sameLock)) return;
      state.mode = mode;
      state.frame = mode === "lock" ? frame : null;
      state.label = mode === "lock" ? label : "";
      if (state.frame) {
        const rect = state.frame.getBoundingClientRect();
        state.large = rect.width > LARGE_WIDTH || rect.height > LARGE_HEIGHT;
      } else {
        state.large = false;
      }
      root.dataset.mode = mode;
      root.dataset.size = state.large ? "lg" : "sm";
      if (state.label) {
        tag.textContent = state.label;
        root.dataset.tag = "on";
        // Etiqueta nasce no ponteiro (cards) ou no canto da mira (botões).
        const [tx, ty] = state.large ? [state.px + 18, state.py + 20] : [springs.tl.x, springs.tl.y - 26];
        tagSpring.x = tx;
        tagSpring.y = ty;
        tagSpring.vx = 0;
        tagSpring.vy = 0;
      } else {
        delete root.dataset.tag;
      }
      wake();
    };

    const resolveTarget = (element: Element | null) => {
      if (!element) return setMode("idle");
      if (element.closest(TEXT_INPUTS)) return setMode("text");
      const target = element.closest<HTMLElement>(TARGETS);
      if (!target) return setMode("idle");
      const frameId = target.dataset.cursorFrame;
      const frame = (frameId ? document.getElementById(frameId) : null) ?? target;
      setMode("lock", frame, target.dataset.cursor ?? "");
    };

    const snapAll = () => {
      const targets = cornerTargets();
      for (const corner of CORNERS) {
        const spring = springs[corner];
        [spring.x, spring.y] = targets[corner];
        spring.vx = 0;
        spring.vy = 0;
      }
    };

    const write = () => {
      dot.style.transform = `translate3d(${snapPx(state.px)}px, ${snapPx(state.py)}px, 0)`;
      for (const corner of CORNERS) {
        const spring = springs[corner];
        cornerEls[corner]!.style.transform = `translate3d(${snapPx(spring.x)}px, ${snapPx(spring.y)}px, 0)`;
      }
      readout.style.transform = `translate3d(${snapPx(springs.br.x + 8)}px, ${snapPx(springs.br.y + 5)}px, 0)`;
      const text = `X${String(Math.max(0, Math.round(state.px))).padStart(4, "0")} Y${String(Math.max(0, Math.round(state.py))).padStart(4, "0")}`;
      if (text !== state.readoutText) {
        state.readoutText = text;
        readout.textContent = text;
      }
      if (state.label) {
        tag.style.transform = `translate3d(${snapPx(tagSpring.x)}px, ${snapPx(tagSpring.y)}px, 0)`;
      }
    };

    const tick = (now: number) => {
      state.raf = 0;
      // Tempo real (limitado a 100 ms após abas em segundo plano) integrado em
      // subpassos fixos: a física fica idêntica a 30, 60 ou 144 fps e estável
      // mesmo quando o frame demora (aparelhos modestos, WebGL pesado).
      const elapsed = state.last ? Math.min((now - state.last) / 1000, 0.1) : 1 / 60;
      state.last = now;
      const substeps = Math.max(1, Math.ceil(elapsed / SUBSTEP));
      const dt = elapsed / substeps;

      if (state.needsHitTest) {
        state.needsHitTest = false;
        resolveTarget(document.elementFromPoint(state.px, state.py));
      }

      const targets = cornerTargets();
      let energy = 0;
      for (let i = 0; i < substeps; i++) {
        energy = 0;
        for (const corner of CORNERS) {
          energy += stepSpring(springs[corner], targets[corner][0], targets[corner][1], dt);
        }
        if (state.label) {
          const [tx, ty] = state.large
            ? [state.px + 18, state.py + 20]
            : [springs.tl.x, springs.tl.y - 26];
          energy += stepSpring(tagSpring, tx, ty, dt, 0.9);
        }
      }
      write();

      const lockAwake = state.mode === "lock" && now - state.lastActivity < LOCK_AWAKE_MS;
      if (state.visible && (energy > 0.08 || lockAwake)) {
        state.raf = requestAnimationFrame(tick);
      } else {
        state.last = 0;
      }
    };

    function wake() {
      if (!state.raf && state.visible) {
        state.raf = requestAnimationFrame(tick);
      }
    }

    const show = () => {
      state.visible = true;
      delete root.dataset.hidden;
    };
    const hide = () => {
      state.visible = false;
      root.dataset.hidden = "true";
      if (state.raf) cancelAnimationFrame(state.raf);
      state.raf = 0;
      state.last = 0;
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return hide();
      state.px = event.clientX;
      state.py = event.clientY;
      state.lastActivity = performance.now();
      if (!state.visible) {
        show();
        resolveTarget(event.target instanceof Element ? event.target : null);
        snapAll();
        if (state.label) {
          [tagSpring.x, tagSpring.y] = state.large ? [state.px + 18, state.py + 20] : [springs.tl.x, springs.tl.y - 26];
        }
        write();
      }
      wake();
    };

    const onOver = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      resolveTarget(event.target instanceof Element ? event.target : null);
    };

    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      state.pressed = true;
      root.dataset.pressed = "true";
      ping.getAnimations().forEach((animation) => animation.cancel());
      const at = `translate3d(${event.clientX}px, ${event.clientY}px, 0) rotate(45deg)`;
      ping.animate(
        [
          { transform: `${at} scale(0.3)`, opacity: 0.9 },
          { transform: `${at} scale(2.4)`, opacity: 0 },
        ],
        { duration: 560, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
      );
      wake();
    };

    const onUp = () => {
      state.pressed = false;
      delete root.dataset.pressed;
      state.lastActivity = performance.now();
      wake();
    };

    // Conteúdo se move sob um ponteiro parado (scroll / Lenis): refaz o hit-test.
    const onScroll = () => {
      if (!state.visible) return;
      state.lastActivity = performance.now();
      state.needsHitTest = true;
      wake();
    };

    const onWindowOut = (event: MouseEvent) => {
      if (!event.relatedTarget) hide();
    };

    // Um <dialog> modal entra na top layer acima do cursor → reergue o cursor.
    const dialogs = new MutationObserver((records) => {
      if (records.some((record) => record.target instanceof HTMLDialogElement && record.target.open)) raise();
    });
    dialogs.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("blur", hide);
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("mouseout", onWindowOut);

    return () => {
      html.classList.remove("has-custom-cursor");
      dialogs.disconnect();
      if (state.raf) cancelAnimationFrame(state.raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("blur", hide);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("mouseout", onWindowOut);
      try {
        if (root.matches(":popover-open")) root.hidePopover();
      } catch {
        /* já desmontado */
      }
    };
  }, []);

  return (
    <div
      ref={rootRef}
      popover="manual"
      aria-hidden="true"
      className="cursor-root"
      data-mode="idle"
      data-size="sm"
      data-hidden="true"
    >
      <span data-el="ping" className="cursor-ping" />
      {CORNERS.map((corner) => (
        <span key={corner} data-c={corner} className="cursor-corner" />
      ))}
      <span data-el="dot" className="cursor-dot" />
      <span data-el="readout" className="cursor-readout" />
      <span data-el="tag" className="cursor-tag" />
    </div>
  );
}
