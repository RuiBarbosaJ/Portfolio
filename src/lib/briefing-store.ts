"use client";

import { useSyncExternalStore } from "react";
import { CONFIGURATOR_STEPS } from "@/lib/briefing";
import type { BudgetId, DeadlineId, GoalId } from "@/data/briefing-options";
import type { ServiceId } from "@/data/services";

/**
 * Store externo mínimo (useSyncExternalStore) que sincroniza a seção de
 * Serviços com o Configurador de Orçamento sem prender a página inteira
 * num Context Provider.
 */

/** Reexportado para os componentes cliente (valor definido em lib/briefing, módulo puro). */
export { CONFIGURATOR_STEPS };

export interface BriefingState {
  step: number;
  services: readonly ServiceId[];
  goal: GoalId | null;
  deadline: DeadlineId | null;
  budget: BudgetId | null;
  name: string;
  company: string;
  contact: string;
  summary: string;
}

const initialState: BriefingState = {
  step: 0,
  services: [],
  goal: null,
  deadline: null,
  budget: null,
  name: "",
  company: "",
  contact: "",
  summary: "",
};

let state: BriefingState = initialState;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const briefingStore = {
  get: () => state,
  set(patch: Partial<BriefingState>) {
    state = { ...state, ...patch };
    emit();
  },
  setStep(step: number) {
    const clamped = Math.max(0, Math.min(CONFIGURATOR_STEPS - 1, step));
    if (clamped === state.step) return;
    state = { ...state, step: clamped };
    emit();
  },
  toggleService(id: ServiceId) {
    const services = state.services.includes(id)
      ? state.services.filter((item) => item !== id)
      : [...state.services, id];
    state = { ...state, services };
    emit();
  },
  /** Usado pelos cards de Serviços: adiciona (sem remover) e volta ao passo 1. */
  selectService(id: ServiceId) {
    const services = state.services.includes(id) ? state.services : [...state.services, id];
    state = { ...state, services, step: 0 };
    emit();
  },
  reset() {
    state = initialState;
    emit();
  },
};

/** Seletor deve retornar primitivos ou referências já existentes no estado. */
export function useBriefing<T>(selector: (state: BriefingState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => selector(state),
    () => selector(initialState),
  );
}
