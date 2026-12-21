/**
 * Preferência "Pausar animações" (WCAG 2.2.2) — parte sem React, segura para o servidor.
 * O estado vive em <html data-motion="paused"> (CSS pausa os loops) + localStorage.
 */
export const MOTION_STORAGE_KEY = "rb-motion";

/** Roda no <head> antes da 1ª pintura: aplica a preferência salva sem "piscar" animação. */
export const motionBootScript = `(function(){try{if(localStorage.getItem("${MOTION_STORAGE_KEY}")==="paused"){document.documentElement.dataset.motion="paused"}}catch(e){}})();`;
