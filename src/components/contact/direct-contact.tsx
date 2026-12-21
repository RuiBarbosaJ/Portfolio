import { ArrowUpRight } from "lucide-react";
import { InstagramIcon, WhatsAppIcon } from "@/components/icons/brand-icons";
import { CopyButton } from "@/components/ui/copy-button";
import { LocalTime } from "@/components/ui/local-time";
import { Magnetic } from "@/components/ui/magnetic";
import { siteConfig } from "@/data/site-config";
import { whatsappUrl } from "@/lib/whatsapp";
import { NewTabHint } from "@/components/ui/new-tab-hint";

/** Card lateral "Direto ao ponto": contato imediato sem formulário. */
export function DirectContact() {
  const { whatsapp, email, instagram } = siteConfig.contact;

  return (
    <div className="flex h-full flex-col p-6 sm:p-10">
      <p className="label-mono text-fg">Direto ao ponto</p>
      <h3 className="text-display mt-6 text-[clamp(1.75rem,1.3rem+1.2vw,2.4rem)]">Prefere conversar agora?</h3>
      <p className="mt-4 text-pretty leading-relaxed text-muted">
        Fale comigo direto, sem formulário. Respondo pessoalmente.
      </p>

      <Magnetic className="mt-8 flex w-full" strength={0.18}>
        <a
          href={whatsappUrl()}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="WHATSAPP"
          className="group flex w-full items-center justify-between gap-4 bg-white px-5 py-4 text-black transition-colors duration-300 hover:bg-metal-200"
        >
          <span>
            <span className="block font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-black/60">
              WhatsApp
            </span>
            <span className="mt-1 block text-[1.15rem] font-medium">{whatsapp.display}</span>
          </span>
          <WhatsAppIcon size={24} className="shrink-0 transition-transform duration-500 group-hover:rotate-12" />
          <NewTabHint />
        </a>
      </Magnetic>

      <div className="mt-3 grid gap-3">
        <CopyButton value={email} label="E-mail · copiar em 1 clique" />
        <a
          href={instagram.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex min-h-11 items-center justify-between gap-4 border border-line px-4 py-3 transition-colors duration-300 hover:border-line-strong"
        >
          <span>
            <span className="label-mono block text-subtle">Instagram</span>
            <span className="mt-1 block text-[0.95rem] text-fg">{instagram.handle}</span>
          </span>
          <span className="flex items-center gap-2 text-muted group-hover:text-fg">
            <InstagramIcon size={18} />
            <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
          </span>
          <NewTabHint />
        </a>
      </div>

      <dl className="mt-auto grid gap-3 border-t border-line pt-6 font-mono text-[0.6875rem] uppercase tracking-[0.14em]">
        <div className="mt-6 flex justify-between gap-4">
          <dt className="text-subtle">Base</dt>
          <dd className="text-right text-muted">{siteConfig.location.label}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-subtle">Atendimento</dt>
          <dd className="text-right text-muted">Todo o Brasil · remoto</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-subtle">Horário local</dt>
          <dd className="text-right text-muted">
            <LocalTime /> BRT
          </dd>
        </div>
      </dl>
    </div>
  );
}
