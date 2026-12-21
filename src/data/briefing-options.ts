/**
 * Opções do Configurador de Orçamento (passos 2 e 3).
 * Edite livremente: os ids são validados no servidor via Zod.
 */

export const goalOptions = [
  { id: "novo-site", label: "Novo site do zero" },
  { id: "redesign", label: "Redesign" },
  { id: "loja-online", label: "Loja online" },
  { id: "sistema-saas", label: "Sistema / SaaS" },
  { id: "design-ia", label: "Design / IA" },
] as const;

export const deadlineOptions = [
  { id: "urgente", label: "O quanto antes" },
  { id: "30-dias", label: "Em até 30 dias" },
  { id: "1-3-meses", label: "1 a 3 meses" },
  { id: "planejando", label: "Sem pressa, planejando" },
] as const;

export const budgetOptions = [
  { id: "ate-3k", label: "Até R$ 3 mil" },
  { id: "3-8k", label: "R$ 3 mil – 8 mil" },
  { id: "8-15k", label: "R$ 8 mil – 15 mil" },
  { id: "15k-mais", label: "Acima de R$ 15 mil" },
  { id: "conversar", label: "Prefiro conversar" },
] as const;

export type GoalId = (typeof goalOptions)[number]["id"];
export type DeadlineId = (typeof deadlineOptions)[number]["id"];
export type BudgetId = (typeof budgetOptions)[number]["id"];

export const goalIds = goalOptions.map((option) => option.id) as [GoalId, ...GoalId[]];
export const deadlineIds = deadlineOptions.map((option) => option.id) as [
  DeadlineId,
  ...DeadlineId[],
];
export const budgetIds = budgetOptions.map((option) => option.id) as [
  BudgetId,
  ...BudgetId[],
];

export function labelOf(
  options: ReadonlyArray<{ id: string; label: string }>,
  id: string | null | undefined,
): string | null {
  if (!id) return null;
  return options.find((option) => option.id === id)?.label ?? null;
}
