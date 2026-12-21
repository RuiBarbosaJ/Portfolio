/** Sufixo para nomes em aria-label de links que abrem nova aba. */
export const NEW_TAB_SUFFIX = " (abre em nova aba)";

/** Aviso só para leitor de tela em links com target="_blank" (técnica G201). */
export function NewTabHint() {
  return <span className="sr-only">{NEW_TAB_SUFFIX}</span>;
}
