import Image from "next/image";
import type { Project } from "@/data/projects";
import { cn } from "@/lib/cn";
import { ProceduralCover } from "./procedural-cover";

interface ProjectCoverProps {
  project: Project;
  number: string;
  /** id do <filter> SVG de distorção (aplicado só quando `distort`). */
  filterId?: string;
  distort?: boolean;
  sizes?: string;
  priority?: boolean;
  /** Mostra a imagem em cores: só dentro do case de peças de design. */
  color?: boolean;
  className?: string;
}

/**
 * Capa 16:10 do projeto.
 * - coverImage null → capa procedural P&B única (nunca vazio).
 * - coverImage "/projects/x.webp" → next/image em P&B (grayscale) mantendo
 *   exatamente o mesmo layout e a mesma distorção no hover.
 */
export function ProjectCover({
  project,
  number,
  filterId,
  distort = false,
  sizes = "(min-width: 768px) 50vw, 100vw",
  priority = false,
  color = false,
  className,
}: ProjectCoverProps) {
  return (
    <div
      className={cn(
        "relative aspect-[16/10] w-full overflow-hidden border border-line bg-abyss transition-colors duration-500 group-hover:border-line-strong",
        className,
      )}
    >
      <div
        className="absolute inset-0 transition-transform duration-[1200ms] ease-out-expo group-hover:scale-[1.035]"
        style={distort && filterId ? { filter: `url(#${filterId})` } : undefined}
      >
        {project.coverImage ? (
          <Image
            src={project.coverImage}
            alt={project.coverAlt}
            fill
            sizes={sizes}
            priority={priority}
            // Já é um WebP de ~75 KB: direto do /public, sem gastar a cota de otimização da Vercel (sem cota, 402).
            unoptimized
            className={cn("object-cover", !color && "grayscale")}
          />
        ) : (
          <ProceduralCover project={project} number={number} />
        )}
      </div>
    </div>
  );
}
