import { siteConfig } from "@/data/site-config";

const WA_BASE = "https://wa.me/";

/**
 * Gera o link oficial do WhatsApp com mensagem pré-preenchida.
 * Sempre via encodeURIComponent (acentos, quebras de linha e *negrito*).
 */
export function whatsappUrl(
  message: string = siteConfig.contact.whatsapp.defaultMessage,
): string {
  return `${WA_BASE}${siteConfig.contact.whatsapp.number}?text=${encodeURIComponent(message)}`;
}
