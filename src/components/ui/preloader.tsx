import { siteConfig } from "@/data/site-config";

/**
 * Preloader P&B (≤ 1.0s) — 100% CSS, renderizado no servidor.
 * - Contador 000→100 via @property + @counter-style (sem JS).
 * - Exibido 1× por sessão: o script inline do <head> marca
 *   `html.rb-skip-preloader` a partir da 2ª visualização (sessionStorage).
 * - Oculto em prefers-reduced-motion.
 * - Se o JS falhar, a animação CSS ainda o remove sozinha.
 */
export function Preloader() {
  return (
    <div className="preloader" aria-hidden="true">
      <div className="flex items-start justify-between gap-6">
        <span className="label-mono text-fg">{siteConfig.signature}</span>
        <span className="label-mono text-right text-subtle">Inicializando interface</span>
      </div>
      <div>
        <div className="preloader-count text-fg" />
        <div className="preloader-bar mt-6">
          <span />
        </div>
        <div className="mt-4 flex justify-between gap-6">
          <span className="label-mono text-subtle">Sites · Lojas · Sistemas</span>
          <span className="label-mono text-subtle">{siteConfig.location.label}</span>
        </div>
      </div>
    </div>
  );
}

/** Executa antes da 1ª pintura: decide se o preloader aparece nesta sessão. */
export const preloaderBootScript = `(function(){try{var d=document.documentElement,k="rb-preloaded";if(sessionStorage.getItem(k)){d.classList.add("rb-skip-preloader")}else{sessionStorage.setItem(k,"1")}}catch(e){document.documentElement.classList.add("rb-skip-preloader")}})();`;
