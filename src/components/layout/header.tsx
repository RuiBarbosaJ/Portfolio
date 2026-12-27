"use client";

import { ButtonLabel } from "@/components/ui/button-label";
import { Magnetic } from "@/components/ui/magnetic";
import { siteConfig } from "@/data/site-config";
import { useCurrentSection } from "@/hooks/use-current-section";
import { cn } from "@/lib/cn";

function StatusBadge() {
  return (
    <span className="label-mono inline-flex items-center gap-2.5 text-muted">
      <span className="relative inline-flex h-1.5 w-1.5">
        <span className="absolute inset-0 animate-pulse-dot rounded-full bg-white" />
        <span className="relative h-1.5 w-1.5 rounded-full bg-white" />
      </span>
      {siteConfig.availability.status}
    </span>
  );
}

/**
 * Barra fixa. O menu tem no máximo 3 itens (pedido do Rui), então fica sempre à vista, sem botão de
 * menu: no celular, "Trajetória" (que vem logo depois dos projetos) dá lugar ao "Pedir orçamento". Com a
 * letra muito ampliada (< 19rem) o botão não cabe ao lado do menu e vira o link "Orçamento"; quando nem
 * os 3 links cabem numa linha, a barra deixa de ser fixa (`.site-header` no globals.css).
 */
export function Header() {
  const section = useCurrentSection();

  return (
    // A faixa preta que esmaece (before) esconde o texto que passaria cortado no vão acima da barra.
    <header className="site-header fixed inset-x-0 top-0 z-50 px-[max(0.75rem,calc(var(--gutter)-0.5rem))] pt-3 before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:bg-linear-to-b before:from-void before:from-40% before:to-transparent md:pt-4 forced-colors:before:hidden">
      {/* Sem nome aqui: ele já abre o hero (pedido do Rui). A barra passa 8px de cada lado
          da borda do conteúdo (--gutter) e para em 78rem = conteúdo máximo (90rem − 2×6,5rem) + 1rem. */}
      <div className="mx-auto flex min-h-14 max-w-[78rem] items-center justify-between gap-2 border border-line bg-abyss px-1.5 md:bg-abyss/75 md:px-2 md:backdrop-blur-md">
        <nav aria-label="Principal" className="min-w-0">
          <ul className="flex flex-wrap items-center sm:gap-1">
            {siteConfig.nav.map((item) => (
              <li key={item.href} className={cn(item.section === "trajetoria" && "max-sm:hidden")}>
                <a
                  href={item.href}
                  aria-current={section === item.section ? "location" : undefined}
                  className="nav-link"
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li className="min-[19rem]:hidden">
              <a href="#orcamento" className="nav-link">
                Orçamento
              </a>
            </li>
          </ul>
        </nav>

        <div className="hidden shrink-0 items-center gap-4 min-[19rem]:flex">
          {/* No hero, a pílula do cartão já diz isto. */}
          <span
            className={cn(
              "hidden transition-[opacity,visibility] duration-500 xl:inline-flex",
              section === "top" && "invisible opacity-0",
            )}
          >
            <StatusBadge />
          </span>
          <Magnetic>
            <a href="#orcamento" data-cursor="ORÇAMENTO" className="btn btn-primary px-3.5 md:px-5">
              {/* Rótulo curto só onde o completo não cabe ao lado do menu (320px, fonte ampliada) */}
              <ButtonLabel>
                <span className="min-[22.25rem]:hidden">Orçamento</span>
                <span className="hidden min-[22.25rem]:inline">Pedir orçamento</span>
              </ButtonLabel>
            </a>
          </Magnetic>
        </div>
      </div>
    </header>
  );
}
