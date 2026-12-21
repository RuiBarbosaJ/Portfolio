"use client";

import { Check, Plus } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/brand-icons";
import type { ServiceId } from "@/data/services";
import { briefingStore, useBriefing } from "@/lib/briefing-store";
import { cn } from "@/lib/cn";
import { scrollToTarget } from "@/lib/scroll";
import { whatsappUrl } from "@/lib/whatsapp";
import { NEW_TAB_SUFFIX } from "@/components/ui/new-tab-hint";

interface ServiceActionsProps {
  serviceId: ServiceId;
  serviceTitle: string;
  whatsappMessage: string;
  emphasis?: boolean;
}

/**
 * Ação dupla de cada serviço:
 *  1) WhatsApp direto com mensagem do serviço
 *  2) Seleciona no Configurador de Orçamento (store compartilhado) e rola até ele
 */
export function ServiceActions({ serviceId, serviceTitle, whatsappMessage, emphasis }: ServiceActionsProps) {
  const selected = useBriefing((state) => state.services.includes(serviceId));

  const selectInConfigurator = () => {
    briefingStore.selectService(serviceId);
    scrollToTarget("#orcamento");
    window.setTimeout(() => {
      document.getElementById("configurador-titulo")?.focus({ preventScroll: true });
    }, 900);
  };

  return (
    <div className="flex flex-wrap gap-2">
      <a
        href={whatsappUrl(whatsappMessage)}
        target="_blank"
        rel="noopener noreferrer"
        data-cursor="WHATSAPP"
        aria-label={`Falar no WhatsApp sobre ${serviceTitle}${NEW_TAB_SUFFIX}`}
        className={cn("btn btn-wrap", emphasis ? "btn-primary" : "btn-ghost")}
      >
        <WhatsAppIcon size={16} />
        WhatsApp
      </a>
      <button
        type="button"
        onClick={selectInConfigurator}
        data-cursor="ORÇAMENTO"
        aria-label={`${selected ? "No orçamento" : "Selecionar no orçamento"}: ${serviceTitle}`}
        className={cn("btn btn-wrap", emphasis ? "btn-ghost" : "btn-quiet border border-line hover:border-line-strong")}
      >
        {selected ? (
          <Check size={16} strokeWidth={1.5} aria-hidden="true" />
        ) : (
          <Plus size={16} strokeWidth={1.5} aria-hidden="true" />
        )}
        {selected ? "No orçamento" : "Selecionar no orçamento"}
      </button>
    </div>
  );
}
