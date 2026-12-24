/**
 * Opções do Configurador de Orçamento (passo 2: objetivo).
 * Edite livremente: os ids são validados no servidor via Zod.
 */

export const goalOptions = [
  { id: "novo-site", label: "Novo site do zero" },
  { id: "redesign", label: "Redesign" },
  { id: "loja-online", label: "Loja online" },
  { id: "sistema-saas", label: "Sistema / SaaS" },
  { id: "design-ia", label: "Design / IA" },
] as const;

export type GoalId = (typeof goalOptions)[number]["id"];

export const goalIds = goalOptions.map((option) => option.id) as [GoalId, ...GoalId[]];

export function labelOf(
  options: ReadonlyArray<{ id: string; label: string }>,
  id: string | null | undefined,
): string | null {
  if (!id) return null;
  return options.find((option) => option.id === id)?.label ?? null;
}
