"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree, type RootState } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useRenderActivity } from "@/hooks/use-render-activity";
import { useMotionPaused } from "@/lib/motion-preference";
import { liquidMetalFragmentShader, liquidMetalVertexShader } from "./shaders";

/**
 * Orçamento por tier (ver CLAUDE.md):
 *  high   → icosfera detail 64 (~253k vértices processados/frame), MSAA, DPR 1–1.75
 *  medium → icosfera detail 34 (~73k), sem MSAA, DPR 1–1.25
 */
const TIER_CONFIG = {
  high: { detail: 64, dpr: [1, 1.75] as const, antialias: true, highQuality: true },
  medium: { detail: 34, dpr: [1, 1.25] as const, antialias: false, highQuality: false },
} as const;

export type SceneTier = keyof typeof TIER_CONFIG;
export type SceneFailure = "context-lost" | "performance";

export interface LiquidMetalCanvasProps {
  tier: SceneTier;
  /** Reage ao mouse (ponteiro fino). Em touch, movimento autônomo suave. */
  interactive: boolean;
  /** Se FPS ficar baixo mesmo no DPR mínimo, cai para o fallback CSS. */
  allowPerformanceFallback: boolean;
  onReady: () => void;
  onFailure: (reason: SceneFailure) => void;
}

const clamp = THREE.MathUtils.clamp;
const damp = THREE.MathUtils.damp;

function computeLayout(width: number, height: number) {
  const aspect = width / height;
  if (aspect >= 1.15) {
    return { x: width * 0.24, y: height * 0.05, scale: Math.min(height * 0.31, width * 0.21), lift: height * 0.28 };
  }
  if (aspect >= 0.8) {
    return { x: width * 0.12, y: height * 0.14, scale: Math.min(height * 0.26, width * 0.3), lift: height * 0.22 };
  }
  return { x: 0, y: height * 0.26, scale: Math.min(width * 0.36, height * 0.17), lift: height * 0.2 };
}

interface LiquidMetalProps {
  detail: number;
  highQuality: boolean;
  interactive: boolean;
  onFirstFrame: () => void;
}

function LiquidMetal({ detail, highQuality, interactive, onFirstFrame }: LiquidMetalProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const pointer = useRef({ x: 0, y: 0, last: Number.NEGATIVE_INFINITY });
  const motion = useRef({ time: 0, intro: 0, scroll: 0, strength: 0, tiltX: 0, tiltY: 0, reported: false });

  const width = useThree((state) => state.viewport.width);
  const height = useThree((state) => state.viewport.height);
  const layout = useMemo(() => computeLayout(width, height), [width, height]);

  const geometry = useMemo(() => new THREE.IcosahedronGeometry(1, detail), [detail]);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAmplitude: { value: 0.3 },
      uFrequency: { value: 0.95 },
      uScroll: { value: 0 },
      uIntro: { value: 0 },
      uPointerDir: { value: new THREE.Vector3(0, 0, 1) },
      uPointerStrength: { value: 0 },
    }),
    [],
  );
  const defines = useMemo(() => {
    const result: Record<string, string> = {};
    if (highQuality) result.HIGH_QUALITY = "";
    return result;
  }, [highQuality]);

  // Disposal explícito dos recursos criados manualmente.
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => {
    const material = materialRef.current;
    return () => material?.dispose();
  }, []);

  useEffect(() => {
    if (!interactive) return;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((event.clientY / window.innerHeight) * 2 - 1);
      pointer.current.last = performance.now();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [interactive]);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    const material = materialRef.current;
    if (!mesh || !material) return;

    const m = motion.current;
    // Delta limitado: ao retomar de uma pausa não há "salto".
    const dt = Math.min(delta, 1 / 30);
    m.time += dt;
    m.intro = Math.min(1, m.intro + dt / 1.8);
    const intro = 1 - Math.pow(1 - m.intro, 3);

    const scrollTarget = clamp(window.scrollY / Math.max(window.innerHeight, 1), 0, 1.2);
    m.scroll = damp(m.scroll, scrollTarget, 6, dt);

    const pointerActive = interactive && performance.now() - pointer.current.last < 2500;
    m.strength = damp(m.strength, pointerActive ? 1 : 0, 2.5, dt);

    const px = interactive ? pointer.current.x : Math.sin(m.time * 0.35) * 0.45;
    const py = interactive ? pointer.current.y : Math.cos(m.time * 0.27) * 0.3;
    m.tiltX = damp(m.tiltX, -py * 0.35, 3, dt);
    m.tiltY = damp(m.tiltY, px * 0.5, 3, dt);

    const u = material.uniforms;
    u.uTime!.value = m.time;
    u.uIntro!.value = intro;
    u.uScroll!.value = m.scroll;
    u.uPointerStrength!.value = interactive ? m.strength : 0.35;
    (u.uPointerDir!.value as THREE.Vector3).set(px * 0.9, py * 0.9, 0.75).normalize();

    mesh.rotation.x = m.tiltX + m.time * 0.04;
    mesh.rotation.y = m.tiltY + m.time * 0.11 + m.scroll * 0.8;
    mesh.scale.setScalar(layout.scale * (0.84 + 0.16 * intro) * (1 - m.scroll * 0.12));
    mesh.position.set(layout.x, layout.y + m.scroll * layout.lift, 0);

    if (!m.reported) {
      m.reported = true;
      onFirstFrame();
    }
  });

  return (
    <mesh ref={meshRef} geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={liquidMetalVertexShader}
        fragmentShader={liquidMetalFragmentShader}
        uniforms={uniforms}
        defines={defines}
      />
    </mesh>
  );
}

export default function LiquidMetalCanvas({
  tier,
  interactive,
  allowPerformanceFallback,
  onReady,
  onFailure,
}: LiquidMetalCanvasProps) {
  const config = TIER_CONFIG[tier];
  const containerRef = useRef<HTMLDivElement>(null);
  const active = useRenderActivity(containerRef);
  // "Pausar animações" (WCAG 2.2.2): desenha o 1º quadro e congela nele.
  const paused = useMotionPaused();
  const [drawn, setDrawn] = useState(false);
  const [dpr, setDpr] = useState<number>(() => (config.dpr[0] + config.dpr[1]) / 2);
  const floorHits = useRef(0);
  const failed = useRef(false);

  const fail = useCallback(
    (reason: SceneFailure) => {
      if (failed.current) return;
      failed.current = true;
      onFailure(reason);
    },
    [onFailure],
  );

  const handleFirstFrame = useCallback(() => {
    // Deixa a entrada (1,8 s) terminar antes de poder congelar — bem abaixo dos 5 s do 2.2.2.
    window.setTimeout(() => setDrawn(true), 2000);
    onReady();
  }, [onReady]);

  const handleCreated = useCallback(
    ({ gl }: RootState) => {
      gl.domElement.addEventListener(
        "webglcontextlost",
        (event) => {
          event.preventDefault();
          fail("context-lost");
        },
        { once: true },
      );
    },
    [fail],
  );

  return (
    <div ref={containerRef} className="absolute inset-0">
      <Canvas
        dpr={dpr}
        frameloop={active && !(paused && drawn) ? "always" : "never"}
        gl={{
          antialias: config.antialias,
          alpha: true,
          depth: true,
          stencil: false,
          powerPreference: "high-performance",
        }}
        camera={{ position: [0, 0, 6], fov: 32, near: 0.1, far: 30 }}
        resize={{ scroll: false, debounce: { scroll: 0, resize: 120 } }}
        onCreated={handleCreated}
        style={{ pointerEvents: "none" }}
        fallback={null}
      >
        <PerformanceMonitor
          flipflops={6}
          onChange={({ factor }) => {
            setDpr(config.dpr[0] + (config.dpr[1] - config.dpr[0]) * factor);
          }}
          onDecline={({ factor }) => {
            if (factor > 0.001) return;
            floorHits.current += 1;
            if (allowPerformanceFallback && floorHits.current >= 3) fail("performance");
          }}
          onFallback={() => setDpr(config.dpr[0])}
        >
          <LiquidMetal
            detail={config.detail}
            highQuality={config.highQuality}
            interactive={interactive}
            onFirstFrame={handleFirstFrame}
          />
        </PerformanceMonitor>
      </Canvas>
    </div>
  );
}
