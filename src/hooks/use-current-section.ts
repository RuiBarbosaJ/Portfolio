"use client";

import { useEffect, useState } from "react";

/**
 * id da seção em leitura: a que cruza a linha a 40% da altura da tela.
 * null fora das seções (faixa de ferramentas, rodapé). Só re-renderiza quando a seção muda.
 */
export function useCurrentSection(): string | null {
  const [current, setCurrent] = useState<string | null>("top");

  useEffect(() => {
    const onLine = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) onLine.add(target.id);
          else onLine.delete(target.id);
        }
        setCurrent([...onLine].at(-1) ?? null);
      },
      { rootMargin: "-40% 0px -60% 0px" },
    );
    for (const section of document.querySelectorAll("main > section[id]")) observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return current;
}
