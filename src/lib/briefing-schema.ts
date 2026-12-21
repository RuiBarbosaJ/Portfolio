import { z } from "zod";
import { budgetIds, deadlineIds, goalIds } from "@/data/briefing-options";
import { serviceIds, type ServiceId } from "@/data/services";
import {
  COMPANY_MAX,
  CONTACT_MAX,
  NAME_MAX,
  NAME_MIN,
  SUMMARY_MAX,
  briefingMessages,
  isValidReturnContact,
  type Briefing,
} from "./briefing";

/**
 * Schemas Zod do briefing.
 * - Servidor: /api/contact valida todo POST.
 * - Cliente: carregado sob demanda (import dinâmico) só ao clicar em
 *   "Enviar por formulário" → Zod fora do bundle inicial.
 */

const serviceIdTuple = serviceIds as [ServiceId, ...ServiceId[]];

export const briefingSchema = z.object({
  services: z.array(z.enum(serviceIdTuple)).max(serviceIds.length).default([]),
  goal: z.enum(goalIds).nullable().default(null),
  deadline: z.enum(deadlineIds).nullable().default(null),
  budget: z.enum(budgetIds).nullable().default(null),
  name: z.string().trim().min(NAME_MIN, briefingMessages.nameMin).max(NAME_MAX, briefingMessages.nameMax),
  company: z.string().trim().max(COMPANY_MAX, briefingMessages.max(COMPANY_MAX)).default(""),
  contact: z.string().trim().max(CONTACT_MAX, briefingMessages.max(CONTACT_MAX)).default(""),
  summary: z.string().trim().max(SUMMARY_MAX, briefingMessages.max(SUMMARY_MAX)).default(""),
});

/** Envio por formulário: exige contato de retorno (não há WhatsApp de origem). */
export const contactRequestSchema = briefingSchema.extend({
  contact: z
    .string()
    .trim()
    .max(CONTACT_MAX, briefingMessages.max(CONTACT_MAX))
    .refine(isValidReturnContact, briefingMessages.contact),
});

export type ContactRequest = z.infer<typeof contactRequestSchema>;

// Garantia em tempo de compilação: o tipo inferido do Zod continua igual ao `Briefing` manual.
type Assert<T extends true> = T;
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
export type BriefingTypesInSync = Assert<Same<z.infer<typeof briefingSchema>, Briefing>>;

export function fieldErrorsOf(error: z.ZodError): Record<string, string[] | undefined> {
  return z.flattenError(error).fieldErrors as Record<string, string[] | undefined>;
}
