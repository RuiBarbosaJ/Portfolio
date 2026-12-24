import { goalOptions, labelOf, type GoalId } from "@/data/briefing-options";
import { getService, type ServiceId } from "@/data/services";

/**
 * Regras e formatação do briefing — SEM dependência de Zod.
 * Fica no bundle inicial (link do WhatsApp é montado a cada tecla).
 * Os schemas Zod (servidor + envio por formulário) estão em ./briefing-schema.ts
 * e reutilizam exatamente estas constantes/mensagens.
 */

/**
 * Passos do configurador de orçamento — fonte única: o contador "Passo 0X / 0Y" e a barra de etapas
 * derivam daqui. Mudou a quantidade? Revise também a intro da seção Contato (escrita por extenso).
 */
export const CONFIGURATOR_STEP_LABELS = ["Serviços", "Objetivo", "Seus dados"] as const;
export const CONFIGURATOR_STEPS = CONFIGURATOR_STEP_LABELS.length;

export const NAME_MIN = 2;
export const NAME_MAX = 80;
export const COMPANY_MAX = 120;
export const CONTACT_MAX = 120;
export const SUMMARY_MAX = 800;

export const briefingMessages = {
  nameMin: "Informe seu nome para eu saber com quem estou falando.",
  nameMax: "Nome muito longo.",
  max: (limit: number) => `Máximo de ${limit} caracteres.`,
  contact: "Informe um e-mail válido ou WhatsApp com DDD para eu responder.",
} as const;

export interface Briefing {
  services: ServiceId[];
  goal: GoalId | null;
  name: string;
  company: string;
  contact: string;
  summary: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim());
}

/** Contato de retorno: e-mail válido ou telefone com DDD (10+ dígitos). */
export function isValidReturnContact(value: string): boolean {
  const trimmed = value.trim();
  if (isEmail(trimmed)) return true;
  return trimmed.replace(/\D/g, "").length >= 10;
}

export function isValidName(value: string): boolean {
  const length = value.trim().length;
  return length >= NAME_MIN && length <= NAME_MAX;
}

/** Normaliza (trim) os campos de texto antes de formatar/enviar. */
export function normalizeBriefing(briefing: Briefing): Briefing {
  return {
    ...briefing,
    services: [...briefing.services],
    name: briefing.name.trim(),
    company: briefing.company.trim(),
    contact: briefing.contact.trim(),
    summary: briefing.summary.trim(),
  };
}

/** Objetivo do passo 2 quando todos os serviços escolhidos apontam para o mesmo; senão, null (a pergunta fica aberta). */
export function suggestedGoal(ids: readonly ServiceId[]): GoalId | null {
  const goals = new Set(ids.map((id) => getService(id)?.goal ?? null));
  const [goal = null] = goals;
  return goals.size === 1 ? goal : null;
}

function serviceLabels(ids: readonly ServiceId[]): string {
  const labels = ids
    .map((id) => getService(id)?.shortTitle)
    .filter((label): label is string => Boolean(label));
  return labels.length > 0 ? labels.join(", ") : "A definir";
}

/**
 * Mensagem estruturada do briefing.
 * `whatsapp` usa *negrito* do WhatsApp; `plain` é usado no e-mail.
 */
export function formatBriefing(briefing: Briefing, variant: "whatsapp" | "plain" = "whatsapp"): string {
  const b = (text: string) => (variant === "whatsapp" ? `*${text}*` : text);
  const lines = [
    "Olá, Rui! Vim pelo seu site e quero um orçamento.",
    "",
    b("BRIEFING DO PROJETO"),
    `• Nome: ${briefing.name || "(não informado)"}`,
    briefing.company ? `• Empresa/Instagram: ${briefing.company}` : null,
    briefing.contact ? `• Contato para retorno: ${briefing.contact}` : null,
    `• Serviços: ${serviceLabels(briefing.services)}`,
    `• Objetivo: ${labelOf(goalOptions, briefing.goal) ?? "A definir"}`,
    briefing.summary ? "" : null,
    briefing.summary ? b("Resumo") : null,
    briefing.summary ? briefing.summary : null,
  ];
  return lines.filter((line): line is string => line !== null).join("\n");
}
