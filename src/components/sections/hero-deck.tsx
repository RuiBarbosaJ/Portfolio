import { ArrowDown, ArrowRight } from "lucide-react";
import { Fragment, type CSSProperties } from "react";
import { WhatsAppIcon } from "@/components/icons/brand-icons";
import { ButtonLabel } from "@/components/ui/button-label";
import { projects } from "@/data/projects";
import { siteConfig } from "@/data/site-config";
import { CONFIGURATOR_STEPS } from "@/lib/briefing";
import { cn } from "@/lib/cn";
import { whatsappUrl } from "@/lib/whatsapp";
import { NewTabHint } from "@/components/ui/new-tab-hint";

const pad = (value: number) => String(value).padStart(2, "0");

/** Legenda que só quebra entre palavras: o telefone nunca parte no hífen. */
function Caption({ children }: { children: string }) {
  return (
    <span className="deck-caption">
      {children.split(" ").map((word, index) => (
        <Fragment key={`${word}-${index}`}>
          {index > 0 ? " " : null}
          <span className="whitespace-nowrap">{word}</span>
        </Fragment>
      ))}
    </span>
  );
}

/**
 * Painel de comando acoplado à base do visor.
 *
 * As ações do hero viram teclas de instrumento — legenda em cima, ação embaixo,
 * divididas por hairlines — em vez de botões soltos sob o parágrafo.
 * A tecla principal carrega a mira "Target Lock" (a mesma do cursor), então
 * quem navega por toque também vê a assinatura do site.
 *
 * Layout: celular → status / [projetos | whatsapp] / orçamento (zona do polegar);
 * sm → status / [projetos | whatsapp | orçamento]; lg → tudo numa faixa só.
 */
export function HeroDeck({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <div className={cn("deck", className)} style={style}>
      <p className="deck-status">
        <span aria-hidden="true" className="deck-led" />
        <span>{siteConfig.availability.service}</span>
      </p>

      <a href="#projetos" data-cursor="PROJETOS" className="deck-key [--gx:0px] [--gy:3px] [grid-area:projects]">
        <span className="deck-key-label">
          <ButtonLabel>Ver projetos</ButtonLabel>
          <ArrowDown size={15} strokeWidth={1.5} aria-hidden="true" className="deck-glyph" />
        </span>
        <Caption>{`${pad(projects.length)} cases`}</Caption>
      </a>

      <a
        href={whatsappUrl()}
        target="_blank"
        rel="noopener noreferrer"
        data-cursor="WHATSAPP"
        className="deck-key [--gx:2px] [--gy:-2px] [grid-area:whatsapp]"
      >
        <span className="deck-key-label">
          <ButtonLabel>WhatsApp</ButtonLabel>
          <WhatsAppIcon size={15} className="deck-glyph" />
        </span>
        <Caption>{siteConfig.contact.whatsapp.display}</Caption>
        <NewTabHint />
      </a>

      <a
        href="#orcamento"
        data-cursor="ORÇAMENTO"
        className="deck-key deck-key-primary [--gx:4px] [--gy:0px] [grid-area:primary]"
      >
        <span className="deck-key-label">
          <ButtonLabel>Solicitar orçamento</ButtonLabel>
          <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" className="deck-glyph" />
        </span>
        <Caption>{`Briefing em ${CONFIGURATOR_STEPS} passos`}</Caption>
        <span aria-hidden="true" className="deck-lock">
          <span data-c="tl" />
          <span data-c="tr" />
          <span data-c="bl" />
          <span data-c="br" />
        </span>
      </a>
    </div>
  );
}
