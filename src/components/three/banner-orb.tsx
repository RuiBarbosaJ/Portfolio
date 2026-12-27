"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import sunBack from "@/assets/profile/sun-back.webp";
import sunFront from "@/assets/profile/sun-front.webp";
import { WebGLErrorBoundary } from "@/components/three/webgl-error-boundary";
import { useDeviceCapability } from "@/hooks/use-device-capability";
import { usePageVisible } from "@/hooks/use-render-activity";
import type { SceneFailure } from "./liquid-metal-canvas";

/** three/R3F só entram no bundle do cliente e só quando o tier permite. */
const LiquidMetalCanvas = dynamic(() => import("./liquid-metal-canvas"), {
  ssr: false,
  loading: () => null,
});

const NOTHING_LOADED = { back: false, front: false, scene: false };
type Part = keyof typeof NOTHING_LOADED;

/**
 * O celular pode descartar o contexto WebGL quando a pessoa troca de app. A cena volta sozinha com a
 * aba à vista; só desiste se cair de novo, várias vezes seguidas, logo depois de voltar.
 */
const RECOVERY = { delay: 600, stableAfter: 10_000, maxLosses: 3 } as const;

/**
 * Orbe de metal líquido no lugar do sol do banner (pedido do Rui, dez/2026).
 *
 * O banner.webp já traz o orbe parado nesse lugar: é a 1ª pintura e a versão sem WebGL (tier low,
 * reduced motion, erro ou, até a cena voltar, contexto perdido). Com WebGL, esta camada entra por
 * cima do mesmo trecho, no mesmo quadro: céu e aro atrás (sun-back), a cena, e a duna com a sombra
 * dela na frente (sun-front). Posição e tamanho: .banner-orb no globals.css.
 */
export function BannerOrb() {
  const capability = useDeviceCapability();
  const rootRef = useRef<HTMLDivElement>(null);
  const [failure, setFailure] = useState<SceneFailure | "error" | null>(null);
  const [loaded, setLoaded] = useState(NOTHING_LOADED);
  // Banner escondido (forced-colors: display none) → nem baixa o three nem abre contexto WebGL.
  // Começa "sem tamanho" e o ResizeObserver libera a cena quando o trecho aparece.
  const [hasSize, setHasSize] = useState(false);
  const pageVisible = usePageVisible();
  const recovery = useRef({ losses: 0, readyAt: Number.POSITIVE_INFINITY });

  useEffect(() => {
    const element = rootRef.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver((entries) => {
      const box = entries[entries.length - 1]?.contentRect;
      if (box) setHasSize(box.width > 0 && box.height > 0);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const live = capability.ready && capability.tier !== "low" && failure === null && hasSize;
  // Só aparece completa: sem o céu, o orbe parado vazaria por trás; sem a duna, o orbe a cobriria.
  const ready = live && loaded.back && loaded.front && loaded.scene;

  const markLoaded = useCallback(
    (part: Part) => setLoaded((current) => (current[part] ? current : { ...current, [part]: true })),
    [],
  );
  const handleReady = useCallback(() => {
    recovery.current.readyAt = performance.now();
    markLoaded("scene");
  }, [markLoaded]);
  const handleFailure = useCallback((reason: SceneFailure | "error") => {
    if (reason === "context-lost") {
      const { losses, readyAt } = recovery.current;
      const wasStable = performance.now() - readyAt > RECOVERY.stableAfter;
      // Infinity: até o próximo 1º quadro, outra queda conta como seguida.
      recovery.current = { losses: wasStable ? 1 : losses + 1, readyAt: Number.POSITIVE_INFINITY };
    }
    setFailure(reason);
    setLoaded(NOTHING_LOADED);
  }, []);
  const handleError = useCallback(() => handleFailure("error"), [handleFailure]);

  useEffect(() => {
    if (failure !== "context-lost" || !pageVisible) return;
    if (recovery.current.losses >= RECOVERY.maxLosses) return;
    const timer = window.setTimeout(() => setFailure(null), RECOVERY.delay);
    return () => window.clearTimeout(timer);
  }, [failure, pageVisible]);

  return (
    <div aria-hidden="true" className="banner-scene">
      <div
        ref={rootRef}
        className="banner-orb"
        data-render={live ? (ready ? "webgl" : "loading") : "fallback"}
        data-tier={capability.ready ? capability.tier : "pending"}
        data-failure={failure ?? undefined}
      >
        {live && (
          <WebGLErrorBoundary onError={handleError}>
            <div className="banner-orb-live">
              <Image
                src={sunBack}
                alt=""
                fill
                unoptimized
                loading="eager"
                onLoad={() => markLoaded("back")}
                onError={handleError}
              />
              <div className="banner-orb-stage">
                <LiquidMetalCanvas
                  interactive={capability.finePointer && !capability.coarsePointer}
                  allowPerformanceFallback={!capability.forced}
                  onReady={handleReady}
                  onFailure={handleFailure}
                />
              </div>
              <Image
                src={sunFront}
                alt=""
                fill
                unoptimized
                loading="eager"
                onLoad={() => markLoaded("front")}
                onError={handleError}
              />
            </div>
          </WebGLErrorBoundary>
        )}
      </div>
    </div>
  );
}
