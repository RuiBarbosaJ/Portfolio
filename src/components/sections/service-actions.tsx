"use client";

import { Check, Plus } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/brand-icons";
import type { ServiceId } from "@/data/services";
import { briefingStore, useBriefing } from "@/lib/briefing-store";
import { scrollToTarget } from "@/lib/scroll";
import { whatsappUrl } from "@/lib/whatsapp";
import { NEW_TAB_SUFFIX } from "@/components/ui/new-tab-hint";

interface ServiceActionsProps {
  serviceId: ServiceId;
  serviceTitle: string;
  whatsappMessage: string;
}

/**
 * Ação dupla de cada serviço, numa linha só (rótulos curtos: cabem lado a lado a partir de 320px):
 *  1) WhatsApp direto com mensagem do serviço
 *  2) Marca o serviço no configurador de orçamento (store compartilhado) e leva até ele
 */
export function ServiceActions({ serviceId, serviceTitle, whatsappMessage }: ServiceActionsProps) {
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
        className="btn btn-primary grow gap-2 px-3 sm:grow-0 sm:px-5"
      >
        <WhatsAppIcon size={16} />
        WhatsApp
      </a>
      <button
        type="button"
        onClick={selectInConfigurator}
        data-cursor="ORÇAMENTO"
        aria-label={`${selected ? "Já no orçamento" : "Pedir orçamento"}: ${serviceTitle}`}
        className="btn btn-ghost grow gap-2 px-3 sm:grow-0 sm:px-5"
      >
        {selected ? (
          <Check size={16} strokeWidth={1.5} aria-hidden="true" />
        ) : (
          <Plus size={16} strokeWidth={1.5} aria-hidden="true" />
        )}
        Orçamento
      </button>
    </div>
  );
}
