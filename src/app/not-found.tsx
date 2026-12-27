import type { Metadata } from "next";
import Link from "next/link";
import { WhatsAppIcon } from "@/components/icons/brand-icons";
import { ButtonLabel } from "@/components/ui/button-label";
import { siteConfig } from "@/data/site-config";
import { whatsappUrl } from "@/lib/whatsapp";
import { NewTabHint } from "@/components/ui/new-tab-hint";

export const metadata: Metadata = {
  title: "Página não encontrada",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main id="conteudo" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden">
      <div aria-hidden="true" className="bg-grid pointer-events-none absolute inset-0 -z-20 opacity-50" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 opacity-70">
        <div className="metal-orb hero-orb" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_top,#000_0%,rgb(0_0_0/0.85)_38%,transparent_75%)] wide:bg-[linear-gradient(to_right,#000_0%,rgb(0_0_0/0.8)_40%,transparent_75%)]"
      />

      {/* prefetch={false}: a pré-busca da home traria junto o banner dela, que aqui não aparece (aviso no console). */}
      <header className="container-x flex h-20 items-center justify-between pt-3">
        <Link href="/" prefetch={false} className="label-mono inline-flex min-h-11 items-center text-[0.75rem] tracking-[0.22em] text-fg">
          {siteConfig.signature}
        </Link>
        <span className="label-mono text-subtle">Erro 404</span>
      </header>

      <div className="container-x flex flex-1 flex-col justify-end pb-[clamp(2rem,8vh,5rem)] pt-16">
        <p className="label-mono flex items-center gap-3 text-muted">
          <span aria-hidden="true" className="h-px w-8 bg-line-strong" />
          404 {"//"} Rota não encontrada
        </p>
        <h1 className="text-display metal-text mt-4 text-[clamp(7rem,30vw,20rem)] font-extrabold leading-[0.8]">
          404
        </h1>
        <p className="mt-8 max-w-lg text-pretty text-lg leading-relaxed text-muted">
          Esta página saiu de órbita. O endereço pode ter mudado ou nunca ter existido.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/" prefetch={false} className="btn btn-primary btn-lg">
            <ButtonLabel>Voltar ao início</ButtonLabel>
          </Link>
          <a
            href={whatsappUrl("Olá, Rui! Encontrei um link quebrado no seu site.")}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost btn-lg"
          >
            <WhatsAppIcon size={16} />
            Falar no WhatsApp
            <NewTabHint />
          </a>
        </div>
      </div>
    </main>
  );
}
