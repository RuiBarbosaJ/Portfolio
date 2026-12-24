import { ArrowUpRight } from "lucide-react";
import { InstagramIcon, WhatsAppIcon } from "@/components/icons/brand-icons";
import { CopyButton } from "@/components/ui/copy-button";
import { LocalTime } from "@/components/ui/local-time";
import { Magnetic } from "@/components/ui/magnetic";
import { siteConfig } from "@/data/site-config";
import { whatsappUrl } from "@/lib/whatsapp";
import { NewTabHint } from "@/components/ui/new-tab-hint";

/** Texto da linha: com a fonte ampliada, o ícone desce de linha e a palavra quebra (nada alarga a página). */
const ROW_TEXT = "min-w-0 flex-[1_1_min-content] [overflow-wrap:break-word]";

/** Card lateral "Direto ao ponto": contato imediato sem formulário. */
export function DirectContact() {
  const { whatsapp, email, instagram } = siteConfig.contact;

  return (
    // lg:p-8: na coluna estreita (1024px), o telefone e o e-mail cabem inteiros na linha
    <div id="contato-direto" className="flex h-full flex-col p-fit-6 sm:p-10 lg:p-8 xl:p-10">
      <p className="label-mono text-fg">Direto ao ponto</p>
      <h3 className="text-display mt-6 text-[clamp(1.75rem,1.3rem+1.2vw,2.4rem)] [overflow-wrap:anywhere]">
        Prefere conversar agora?
      </h3>
      <p className="mt-4 text-pretty leading-relaxed text-muted">
        Fale comigo direto, sem formulário. Respondo pessoalmente.
      </p>

      <Magnetic className="mt-8 flex w-full" strength={0.18}>
        <a
          href={whatsappUrl()}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="WHATSAPP"
          className="group flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-2 bg-white px-fit-5 py-4 text-black transition-colors duration-300 hover:bg-metal-200"
        >
          <span className={ROW_TEXT}>
            <span className="block font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-black/60">
              WhatsApp
            </span>
            <span className="mt-1 block text-[1.15rem] font-medium">{whatsapp.display}</span>
          </span>
          <WhatsAppIcon size={24} className="shrink-0 transition-transform duration-500 group-hover:rotate-12" />
          <NewTabHint />
        </a>
      </Magnetic>

      <div className="mt-3 grid grid-cols-1 gap-3">
        <CopyButton value={email} label="E-mail" />
        <a
          href={instagram.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-2 border border-line px-fit-4 py-3 transition-colors duration-300 hover:border-line-strong"
        >
          <span className={ROW_TEXT}>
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
        <div className="mt-6 flex flex-wrap justify-between gap-x-4">
          <dt className="text-subtle">Base</dt>
          <dd className="flex-[1_1_min-content] text-right text-muted">{siteConfig.location.label}</dd>
        </div>
        <div className="flex flex-wrap justify-between gap-x-4">
          <dt className="text-subtle">Atendimento</dt>
          <dd className="flex-[1_1_min-content] text-right text-muted">Todo o Brasil · remoto</dd>
        </div>
        <div className="flex flex-wrap justify-between gap-x-4">
          <dt className="text-subtle">Horário local</dt>
          <dd className="flex-[1_1_min-content] text-right text-muted">
            <LocalTime /> BRT
          </dd>
        </div>
      </dl>
    </div>
  );
}
