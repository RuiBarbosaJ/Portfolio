"use client";

import { ArrowDownRight, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { InstagramIcon, WhatsAppIcon } from "@/components/icons/brand-icons";
import { ButtonLabel } from "@/components/ui/button-label";
import { Magnetic } from "@/components/ui/magnetic";
import { MotionToggle } from "@/components/ui/motion-toggle";
import { siteConfig } from "@/data/site-config";
import { getLenis } from "@/lib/scroll";
import { whatsappUrl } from "@/lib/whatsapp";
import { NewTabHint } from "@/components/ui/new-tab-hint";

const EASE = [0.16, 1, 0.3, 1] as const;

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

export function Header() {
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => setOpen(false), []);

  // Menu aberto: trava scroll, torna o resto da página inerte, Esc fecha, foco preso.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const main = document.getElementById("conteudo");
    const footer = document.getElementById("rodape");
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    getLenis()?.stop();
    main?.setAttribute("inert", "");
    footer?.setAttribute("inert", "");

    const first = headerRef.current?.querySelector<HTMLElement>("[data-menu-link]");
    first?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (event.key !== "Tab" || !headerRef.current) return;
      const focusables = Array.from(
        headerRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
      ).filter((element) => element.offsetParent !== null);
      const firstEl = focusables[0];
      const lastEl = focusables[focusables.length - 1];
      if (!firstEl || !lastEl) return;
      if (event.shiftKey && document.activeElement === firstEl) {
        event.preventDefault();
        lastEl.focus();
      } else if (!event.shiftKey && document.activeElement === lastEl) {
        event.preventDefault();
        firstEl.focus();
      }
    };

    const desktop = window.matchMedia("(min-width: 1024px)");
    const onDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onDesktop);
    return () => {
      root.style.overflow = previousOverflow;
      getLenis()?.start();
      main?.removeAttribute("inert");
      footer?.removeAttribute("inert");
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onDesktop);
    };
  }, [open]);

  return (
    <header ref={headerRef} className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-5 md:pt-4">
      <div className="relative z-10 mx-auto flex h-14 max-w-[90rem] items-center justify-between gap-3 border border-line bg-abyss/90 pl-4 pr-1.5 md:bg-abyss/75 md:pl-5 md:pr-2 md:backdrop-blur-md">
        <a
          href="#top"
          onClick={close}
          className="label-mono flex min-h-11 shrink-0 items-center text-[0.75rem] tracking-[0.22em] text-fg"
          aria-label={`${siteConfig.name} — início`}
        >
          {siteConfig.signature}
        </a>

        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {siteConfig.nav.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="flex min-h-11 items-center px-3 text-[0.875rem] text-muted transition-colors duration-300 hover:text-fg"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2 md:gap-4">
          <span className="hidden xl:inline-flex">
            <StatusBadge />
          </span>
          <MotionToggle className="hidden lg:inline-flex" />
          <Magnetic className="hidden xs:inline-flex">
            <a href="#orcamento" data-cursor="ORÇAMENTO" className="btn btn-primary px-4 md:px-5">
              <ButtonLabel>Iniciar Projeto</ButtonLabel>
            </a>
          </Magnetic>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            className="touch-target inline-flex items-center justify-center border border-line text-fg transition-colors duration-300 hover:border-line-strong lg:hidden"
          >
            {open ? (
              <X size={20} strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Menu size={20} strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu-mobile"
            className="fixed inset-0 h-[100dvh] min-h-[100dvh] overflow-y-auto bg-void lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.25 } }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
            <div className="relative flex min-h-[100dvh] flex-col justify-between px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-28">
              <nav aria-label="Menu principal">
                <ul className="border-t border-line">
                  {siteConfig.nav.map((item, index) => (
                    <motion.li
                      key={item.href}
                      className="border-b border-line"
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, ease: EASE, delay: 0.06 + index * 0.05 }}
                    >
                      <a
                        href={item.href}
                        onClick={close}
                        data-menu-link=""
                        className="flex min-h-16 items-center justify-between gap-4 py-4"
                      >
                        <span className="text-display text-[clamp(2.25rem,11vw,3.75rem)]">{item.label}</span>
                        <ArrowDownRight size={22} strokeWidth={1.5} aria-hidden="true" className="text-subtle" />
                      </a>
                    </motion.li>
                  ))}
                </ul>
              </nav>

              <motion.div
                className="mt-12 grid gap-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.3 }}
              >
                <StatusBadge />
                <a href="#orcamento" onClick={close} className="btn btn-primary btn-lg w-full">
                  <ButtonLabel>Iniciar Projeto</ButtonLabel>
                </a>
                <div className="grid grid-cols-2 gap-3">
                  <a
                    href={whatsappUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-ghost w-full"
                  >
                    <WhatsAppIcon size={16} />
                    WhatsApp
                    <NewTabHint />
                  </a>
                  <a
                    href={siteConfig.contact.instagram.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-ghost w-full"
                  >
                    <InstagramIcon size={16} />
                    Instagram
                    <NewTabHint />
                  </a>
                </div>
                <MotionToggle variant="row" />
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
