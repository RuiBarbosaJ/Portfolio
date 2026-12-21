import { cn } from "@/lib/cn";

/**
 * Fallback visual monocromático (Tier Low, sem WebGL, reduced motion,
 * perda de contexto ou enquanto o chunk 3D carrega).
 * 100% CSS: gradientes cônicos/radiais + rotação em transform (compositor).
 * Mesma posição/escala aproximada da escultura WebGL → crossfade sem salto.
 */
export function MetalFallback({ visible = true, animate = true }: { visible?: boolean; animate?: boolean }) {
  return (
    <div
      className={cn(
        "absolute inset-0 transition-opacity duration-700 ease-out",
        visible ? "opacity-100" : "opacity-0",
      )}
    >
      <div className="metal-orb hero-orb" data-static={animate ? "false" : "true"} />
    </div>
  );
}
