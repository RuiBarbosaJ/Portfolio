"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree, type RootState } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useRenderActivity } from "@/hooks/use-render-activity";
import { liquidMetalFragmentShader, liquidMetalVertexShader, orbScene } from "./shaders";

/**
 * O palco é pequeno (~75–175px): MSAA e DPR 2 cabem em qualquer aparelho com WebGL (borda lisa
 * sobre o céu claro do banner). O PerformanceMonitor baixa o DPR se o FPS cair.
 */
const DPR = { min: 1, max: 2 } as const;
const dprFor = (factor: number) => DPR.min + (DPR.max - DPR.min) * factor;

/** ~20 fps de verdade: o PerformanceMonitor conta um quadro a mais por amostra de 250 ms. */
const TOO_SLOW = 24;

/**
 * [abaixo disso perde qualidade, acima disso recupera], pela maior taxa já vista na tela. Um teto de
 * 30 fps (iPhone no modo de pouca energia) não é lentidão.
 */
function fpsBounds(refreshRate: number): [number, number] {
  if (refreshRate > 100) return [60, 100];
  return refreshRate > 45 ? [40, 60] : [TOO_SLOW, 30];
}

export type SceneFailure = "context-lost" | "performance";

export interface LiquidMetalCanvasProps {
  /** Reage ao mouse (ponteiro fino). Em touch, movimento autônomo suave. */
  interactive: boolean;
  /** Abaixo de ~20 fps mesmo no DPR mínimo, volta ao orbe parado do banner. */
  allowPerformanceFallback: boolean;
  onReady: () => void;
  onFailure: (reason: SceneFailure) => void;
}

const clamp = THREE.MathUtils.clamp;
const damp = THREE.MathUtils.damp;

interface LiquidMetalProps {
  interactive: boolean;
  onFirstFrame: () => void;
}

function LiquidMetal({ interactive, onFirstFrame }: LiquidMetalProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const pointer = useRef({ x: 0, y: 0, last: Number.NEGATIVE_INFINITY });
  // Tudo parte do quadro parado do banner (startTime, sem inclinação nem bojo): troca sem salto.
  const motion = useRef({
    time: orbScene.startTime as number,
    scroll: 0,
    strength: 0,
    tiltX: 0,
    tiltY: 0,
    reported: false,
  });

  const width = useThree((state) => state.viewport.width);
  const height = useThree((state) => state.viewport.height);

  const geometry = useMemo(() => new THREE.IcosahedronGeometry(1, orbScene.detail), []);
  const uniforms = useMemo(
    () => ({
      uTime: { value: orbScene.startTime as number },
      uAmplitude: { value: orbScene.amplitude },
      uFrequency: { value: orbScene.frequency },
      uScroll: { value: 0 },
      uPointerDir: { value: new THREE.Vector3(0, 0, 1) },
      uPointerStrength: { value: 0 },
    }),
    [],
  );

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

    const scrollTarget = clamp(window.scrollY / Math.max(window.innerHeight, 1), 0, 1.2);
    m.scroll = damp(m.scroll, scrollTarget, 6, dt);

    const pointerActive = interactive && performance.now() - pointer.current.last < 2500;
    m.strength = damp(m.strength, interactive ? (pointerActive ? 1 : 0) : 0.35, 2.5, dt);

    const px = interactive ? pointer.current.x : Math.sin(m.time * 0.35) * 0.45;
    const py = interactive ? pointer.current.y : Math.cos(m.time * 0.27) * 0.3;
    m.tiltX = damp(m.tiltX, -py * 0.35, 3, dt);
    m.tiltY = damp(m.tiltY, px * 0.5, 3, dt);

    const u = material.uniforms;
    u.uTime!.value = m.time;
    u.uScroll!.value = m.scroll;
    u.uPointerStrength!.value = m.strength;
    (u.uPointerDir!.value as THREE.Vector3).set(px * 0.9, py * 0.9, 0.75).normalize();

    // Centrado no palco (= centro do sol); ao rolar a página, sobe por trás da duna.
    mesh.rotation.x = m.tiltX + m.time * orbScene.spin.x;
    mesh.rotation.y = m.tiltY + m.time * orbScene.spin.y + m.scroll * 0.8;
    mesh.scale.setScalar(Math.min(width, height) * orbScene.scale * (1 - m.scroll * 0.12));
    mesh.position.set(0, m.scroll * height * 0.18, 0);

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
      />
    </mesh>
  );
}

export default function LiquidMetalCanvas({
  interactive,
  allowPerformanceFallback,
  onReady,
  onFailure,
}: LiquidMetalCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const active = useRenderActivity(containerRef);
  const [dpr, setDpr] = useState<number>(DPR.max);
  const floorHits = useRef(0);
  const failed = useRef(false);

  // Ao desmontar, o R3F derruba o próprio contexto: essa perda não é falha (derrubaria a cena nova).
  useEffect(() => {
    failed.current = false;
    return () => {
      failed.current = true;
    };
  }, []);

  const fail = useCallback(
    (reason: SceneFailure) => {
      if (failed.current) return;
      failed.current = true;
      onFailure(reason);
    },
    [onFailure],
  );

  const handleCreated = useCallback(
    ({ gl }: RootState) => {
      gl.domElement.addEventListener(
        "webglcontextlost",
        (event) => {
          event.preventDefault();
          // O R3F ainda chama isto ao desmontar; com o contexto já perdido, o three só avisa no console.
          gl.forceContextLoss = () => {};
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
        frameloop={active ? "always" : "never"}
        gl={{
          antialias: true,
          alpha: true,
          depth: true,
          stencil: false,
          powerPreference: "high-performance",
        }}
        camera={{ position: [0, 0, orbScene.camera.distance], fov: orbScene.camera.fov, near: 0.1, far: 30 }}
        resize={{ scroll: false, debounce: { scroll: 0, resize: 120 } }}
        onCreated={handleCreated}
        style={{ pointerEvents: "none" }}
        fallback={null}
      >
        {/* Uma avaliação a cada ~3 s. Duas armadilhas do drei 10.7: `flipflops` também conta as
            avaliações boas (depois de ~17 s a 60 fps, jogava o DPR no mínimo: orbe borrado) e
            `onChange` não dispara quando o fator chega a 0 (o DPR nunca chegava ao mínimo). */}
        <PerformanceMonitor
          factor={1}
          step={0.5}
          bounds={fpsBounds}
          onIncline={({ factor }) => {
            setDpr(dprFor(factor));
            floorHits.current = 0;
          }}
          onDecline={({ factor, averages }) => {
            setDpr(dprFor(factor));
            if (factor > 0.001) return;
            // No DPR mínimo, entre 20 e 40 fps a animação ainda vale a pena; só desiste depois de 3
            // avaliações abaixo disso (~13 s no total).
            if (averages.filter((fps) => fps < TOO_SLOW).length <= averages.length / 2) return;
            floorHits.current += 1;
            if (allowPerformanceFallback && floorHits.current >= 3) fail("performance");
          }}
        >
          <LiquidMetal interactive={interactive} onFirstFrame={onReady} />
        </PerformanceMonitor>
      </Canvas>
    </div>
  );
}
