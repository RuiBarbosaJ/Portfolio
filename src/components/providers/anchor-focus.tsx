"use client";

import { useEffect } from "react";
import { prepareScroll } from "@/lib/scroll";

/**
 * Âncoras internas (#orcamento, #projetos…): o Lenis intercepta o clique e o
 * navegador deixa de mover o ponto de foco — quem usa teclado ou leitor de tela
 * continuaria "preso" no link de origem. Aqui o foco acompanha o destino, sem
 * rolar (a rolagem segue com o Lenis ou nativa), em qualquer dispositivo.
 * O prepareScroll roda antes do Lenis (ele escuta em window; aqui é document).
 *
 * Seções sem foco nativo recebem tabindex="-1" (foco programático apenas) e
 * `data-anchor-target`, que remove o contorno visual do contêiner inteiro.
 */
export function AnchorFocus() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (!(event.target instanceof Element)) return;

      const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
      const id = link?.hash.slice(1);
      if (!link || !id) return;

      const target = document.getElementById(decodeURIComponent(id));
      if (!target) return;
      prepareScroll(target);

      // No próximo quadro: depois que o navegador tratou a âncora.
      requestAnimationFrame(() => {
        if (!target.hasAttribute("tabindex") && target.tabIndex < 0) {
          target.setAttribute("tabindex", "-1");
          target.setAttribute("data-anchor-target", "");
        }
        target.focus({ preventScroll: true });
      });
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
