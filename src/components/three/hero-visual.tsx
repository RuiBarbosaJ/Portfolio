"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { MetalFallback } from "@/components/three/metal-fallback";
import { WebGLErrorBoundary } from "@/components/three/webgl-error-boundary";
import { useDeviceCapability } from "@/hooks/use-device-capability";
import { cn } from "@/lib/cn";
import type { SceneFailure } from "./liquid-metal-canvas";

/** three/R3F só entram no bundle do cliente e só quando o tier permite. */
const LiquidMetalCanvas = dynamic(() => import("./liquid-metal-canvas"), {
  ssr: false,
  loading: () => null,
});

export function HeroVisual() {
  const capability = useDeviceCapability();
  const [failure, setFailure] = useState<SceneFailure | "error" | null>(null);
  const [sceneReady, setSceneReady] = useState(false);

  const sceneTier =
    capability.ready && capability.tier !== "low" && failure === null ? capability.tier : null;

  const handleReady = useCallback(() => setSceneReady(true), []);
  const handleFailure = useCallback((reason: SceneFailure) => {
    setFailure(reason);
    setSceneReady(false);
  }, []);
  const handleError = useCallback(() => {
    setFailure("error");
    setSceneReady(false);
  }, []);

  const renderMode = sceneTier ? (sceneReady ? "webgl" : "loading") : "fallback";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      data-render={renderMode}
      data-tier={capability.ready ? capability.tier : "pending"}
      data-failure={failure ?? undefined}
    >
      <MetalFallback
        visible={renderMode !== "webgl"}
        animate={capability.ready && !capability.reducedMotion}
      />
      {sceneTier && (
        <WebGLErrorBoundary onError={handleError}>
          <div
            className={cn(
              "absolute inset-0 transition-opacity duration-[1400ms] ease-out",
              sceneReady ? "opacity-100" : "opacity-0",
            )}
          >
            <LiquidMetalCanvas
              tier={sceneTier}
              interactive={capability.finePointer && !capability.coarsePointer}
              allowPerformanceFallback={!capability.forced}
              onReady={handleReady}
              onFailure={handleFailure}
            />
          </div>
        </WebGLErrorBoundary>
      )}
    </div>
  );
}
