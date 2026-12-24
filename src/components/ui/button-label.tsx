import type { ReactNode } from "react";

/**
 * Rótulo duplicado para o hover "roll" dos botões (.btn .btn-label).
 * A cópia é aria-hidden: leitores de tela ouvem o texto uma única vez.
 */
export function ButtonLabel({ children }: { children: ReactNode }) {
  return (
    <span className="btn-label">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
}
