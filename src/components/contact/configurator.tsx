"use client";

import { ArrowLeft, ArrowRight, Check, LoaderCircle, Send } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";
import { WhatsAppIcon } from "@/components/icons/brand-icons";
import { ButtonLabel } from "@/components/ui/button-label";
import { budgetOptions, deadlineOptions, goalOptions, labelOf } from "@/data/briefing-options";
import { services } from "@/data/services";
import {
  SUMMARY_MAX,
  briefingMessages,
  formatBriefing,
  isValidName,
  normalizeBriefing,
  type Briefing,
} from "@/lib/briefing";
import { NewTabHint } from "@/components/ui/new-tab-hint";
import { CONFIGURATOR_STEPS, briefingStore, useBriefing, type BriefingState } from "@/lib/briefing-store";
import { cn } from "@/lib/cn";
import { scrollToTarget } from "@/lib/scroll";
import { whatsappUrl } from "@/lib/whatsapp";

const EASE = [0.16, 1, 0.3, 1] as const;

const STEP_LABELS = ["Serviços", "Objetivo", "Prazo & investimento", "Seus dados"] as const;

type Status = "idle" | "submitting" | "sent" | "fallback" | "error" | "rate-limited";
type FieldErrors = Partial<Record<"name" | "company" | "contact" | "summary", string>>;

function toPayload(state: BriefingState): Briefing {
  return {
    services: [...state.services],
    goal: state.goal,
    deadline: state.deadline,
    budget: state.budget,
    name: state.name,
    company: state.company,
    contact: state.contact,
    summary: state.summary,
  };
}

function firstErrors(fieldErrors: Record<string, string[] | undefined>): FieldErrors {
  const result: FieldErrors = {};
  for (const key of ["name", "company", "contact", "summary"] as const) {
    const message = fieldErrors[key]?.[0];
    if (message) result[key] = message;
  }
  return result;
}

function ChoiceChip({
  type,
  name,
  checked,
  onChange,
  children,
}: {
  type: "checkbox" | "radio";
  name: string;
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
}) {
  return (
    <label className="chip">
      <input type={type} name={name} checked={checked} onChange={onChange} className="sr-only" />
      <span className="chip-box" aria-hidden="true">
        <Check size={10} strokeWidth={2.5} />
      </span>
      {children}
    </label>
  );
}

function StepHeading({ title, hint }: { title: string; hint: string }) {
  return (
    <>
      <legend className="text-display text-[clamp(1.6rem,1.2rem+1.4vw,2.4rem)]">{title}</legend>
      <p className="mt-3 text-muted">{hint}</p>
    </>
  );
}

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="label-mono text-muted">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-erro`} className="mt-2 text-[0.875rem] text-fg">
          <span aria-hidden="true">— </span>
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-dica`} className="mt-2 text-[0.8125rem] text-subtle">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function Configurator() {
  const state = useBriefing((current) => current);
  const { step } = state;
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [honeypot, setHoneypot] = useState("");
  const mountedAt = useRef(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const contactRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  /** Foco a aplicar quando o próximo passo montar (o "Próximo" some no último passo). */
  const pendingFocus = useRef<"name" | null>(null);

  useEffect(() => {
    mountedAt.current = performance.now();
  }, []);

  // Fallback/erro trazem uma ação (WhatsApp): o foco vai para a caixa, que é lida inteira.
  useEffect(() => {
    if (status === "fallback" || status === "error" || status === "rate-limited") {
      resultRef.current?.focus({ preventScroll: true });
    }
  }, [status]);

  // Ref de callback do passo: roda quando o passo novo monta (depois da saída animada).
  const onStepMount = useCallback((node: HTMLDivElement | null) => {
    if (!node || pendingFocus.current !== "name") return;
    pendingFocus.current = null;
    nameRef.current?.focus();
  }, []);

  const payload = normalizeBriefing(toPayload(state));
  const nameValid = isValidName(payload.name);
  const whatsappHref = whatsappUrl(formatBriefing(payload));

  const goTo = (next: number) => {
    briefingStore.setStep(next);
    setStatus((current) => (current === "sent" ? current : "idle"));
    // No mobile o botão "Próximo" fica longe do topo: traz o novo passo para a vista.
    const root = rootRef.current;
    if (root && root.getBoundingClientRect().top < 0) scrollToTarget(root);
  };

  const ensureName = (): boolean => {
    if (nameValid) return true;
    setErrors({ name: briefingMessages.nameMin });
    if (step !== CONFIGURATOR_STEPS - 1) briefingStore.setStep(CONFIGURATOR_STEPS - 1);
    window.setTimeout(() => nameRef.current?.focus(), 80);
    return false;
  };

  const onWhatsAppClick = (event: ReactMouseEvent<HTMLAnchorElement>) => {
    if (!ensureName()) event.preventDefault();
  };

  const submitForm = async () => {
    // aria-disabled (e não disabled) mantém o foco no botão durante o envio.
    if (status === "submitting") return;
    // Zod carregado sob demanda: fora do bundle inicial.
    const { contactRequestSchema, fieldErrorsOf } = await import("@/lib/briefing-schema");
    const result = contactRequestSchema.safeParse(toPayload(state));
    if (!result.success) {
      const next = firstErrors(fieldErrorsOf(result.error));
      setErrors(next);
      window.setTimeout(() => (next.name ? nameRef : contactRef).current?.focus(), 30);
      return;
    }
    setErrors({});
    setStatus("submitting");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...result.data,
          website: honeypot,
          elapsedMs: Math.round(performance.now() - mountedAt.current),
        }),
      });
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        code?: string;
        fieldErrors?: Record<string, string[] | undefined>;
      } | null;

      if (response.ok && data?.ok) setStatus("sent");
      else if (data?.code === "EMAIL_NOT_CONFIGURED" || data?.code === "EMAIL_FAILED") setStatus("fallback");
      else if (response.status === 429) setStatus("rate-limited");
      else if (data?.code === "INVALID" && data.fieldErrors) {
        setErrors(firstErrors(data.fieldErrors));
        setStatus("idle");
      } else setStatus("error");
    } catch {
      setStatus("error");
    }
  };

  const selectedServices = services.filter((service) => state.services.includes(service.id));
  const summaryParts = [
    selectedServices.length > 0
      ? `${selectedServices.length} ${selectedServices.length === 1 ? "serviço" : "serviços"}`
      : null,
    labelOf(goalOptions, state.goal),
    labelOf(deadlineOptions, state.deadline),
    labelOf(budgetOptions, state.budget),
  ].filter(Boolean);

  const isLast = step === CONFIGURATOR_STEPS - 1;
  const showWhatsAppFallback = status === "fallback" || status === "error" || status === "rate-limited";

  return (
    <div ref={rootRef} className="flex h-full flex-col p-6 sm:p-10">
      <div className="flex items-center justify-between gap-4">
        <h3 id="configurador-titulo" tabIndex={-1} className="label-mono text-fg focus:outline-none">
          Configurador de orçamento
        </h3>
        <p className="label-mono shrink-0 whitespace-nowrap text-subtle" aria-live="polite">
          Passo {String(step + 1).padStart(2, "0")} / {String(CONFIGURATOR_STEPS).padStart(2, "0")}
          <span className="sr-only">: {STEP_LABELS[step]}</span>
        </p>
      </div>

      <ol className="mt-6 grid grid-cols-4 gap-2" aria-label="Etapas do configurador">
        {STEP_LABELS.map((label, index) => (
          <li key={label}>
            <button
              type="button"
              onClick={() => goTo(index)}
              aria-current={index === step ? "step" : undefined}
              className="group flex min-h-11 w-full flex-col justify-end gap-2 text-left"
            >
              <span
                data-on={index <= step ? "" : undefined}
                className={cn(
                  "step-bar block h-px w-full transition-colors duration-500",
                  index <= step ? "bg-white" : "bg-line-strong",
                )}
              />
              <span
                className={cn(
                  "hidden font-mono text-[0.625rem] uppercase tracking-[0.14em] transition-colors duration-300 sm:block",
                  index === step ? "text-fg" : "text-subtle group-hover:text-muted",
                )}
              >
                {String(index + 1).padStart(2, "0")} {label}
              </span>
              <span className="sr-only sm:hidden">{label}</span>
            </button>
          </li>
        ))}
      </ol>

      <form
        className="mt-10 flex flex-1 flex-col"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (isLast) return;
          // O botão "Próximo" desmonta no último passo: o foco segue para o 1º campo.
          if (step + 1 === CONFIGURATOR_STEPS - 1) pendingFocus.current = "name";
          goTo(step + 1);
        }}
      >
        <div className="min-h-[19rem]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              ref={onStepMount}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              {step === 0 && (
                <fieldset>
                  <StepHeading title="Quais serviços você precisa?" hint="Selecione quantos quiser. Dá para ajustar depois." />
                  <div className="mt-8 flex flex-wrap gap-2">
                    {services.map((service) => (
                      <ChoiceChip
                        key={service.id}
                        type="checkbox"
                        name="servicos"
                        checked={state.services.includes(service.id)}
                        onChange={() => briefingStore.toggleService(service.id)}
                      >
                        {service.shortTitle}
                      </ChoiceChip>
                    ))}
                  </div>
                </fieldset>
              )}

              {step === 1 && (
                <fieldset>
                  <StepHeading title="Qual é o objetivo principal?" hint="Isso define o ponto de partida do projeto." />
                  <div className="mt-8 flex flex-wrap gap-2">
                    {goalOptions.map((option) => (
                      <ChoiceChip
                        key={option.id}
                        type="radio"
                        name="objetivo"
                        checked={state.goal === option.id}
                        onChange={() => briefingStore.set({ goal: option.id })}
                      >
                        {option.label}
                      </ChoiceChip>
                    ))}
                  </div>
                </fieldset>
              )}

              {step === 2 && (
                <div className="grid gap-10">
                  <fieldset>
                    <StepHeading title="Prazo e investimento" hint="Uma faixa aproximada já ajuda a propor o escopo certo." />
                    <p className="label-mono mt-8 text-subtle">Prazo</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {deadlineOptions.map((option) => (
                        <ChoiceChip
                          key={option.id}
                          type="radio"
                          name="prazo"
                          checked={state.deadline === option.id}
                          onChange={() => briefingStore.set({ deadline: option.id })}
                        >
                          {option.label}
                        </ChoiceChip>
                      ))}
                    </div>
                  </fieldset>
                  <fieldset>
                    <legend className="label-mono text-subtle">Faixa de investimento</legend>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {budgetOptions.map((option) => (
                        <ChoiceChip
                          key={option.id}
                          type="radio"
                          name="investimento"
                          checked={state.budget === option.id}
                          onChange={() => briefingStore.set({ budget: option.id })}
                        >
                          {option.label}
                        </ChoiceChip>
                      ))}
                    </div>
                  </fieldset>
                </div>
              )}

              {step === 3 && (
                <fieldset>
                  <StepHeading title="Para quem é o projeto?" hint="Só o nome é obrigatório para enviar pelo WhatsApp." />
                  <div className="mt-8 grid gap-7 sm:grid-cols-2">
                    <Field id="briefing-nome" label="Nome *" error={errors.name}>
                      <input
                        ref={nameRef}
                        id="briefing-nome"
                        className="field"
                        autoComplete="name"
                        value={state.name}
                        maxLength={80}
                        aria-required="true"
                        aria-invalid={errors.name ? true : undefined}
                        aria-describedby={errors.name ? "briefing-nome-erro" : undefined}
                        onChange={(event) => {
                          briefingStore.set({ name: event.target.value });
                          if (errors.name) setErrors((current) => ({ ...current, name: undefined }));
                        }}
                        placeholder="Seu nome"
                      />
                    </Field>
                    <Field id="briefing-empresa" label="Empresa ou Instagram" error={errors.company}>
                      <input
                        id="briefing-empresa"
                        className="field"
                        autoComplete="organization"
                        value={state.company}
                        maxLength={120}
                        onChange={(event) => briefingStore.set({ company: event.target.value })}
                        placeholder="@suamarca"
                      />
                    </Field>
                    <div className="sm:col-span-2">
                      <Field
                        id="briefing-contato"
                        label="Contato para retorno"
                        hint="WhatsApp ou e-mail — obrigatório apenas no envio por formulário."
                        error={errors.contact}
                      >
                        <input
                          ref={contactRef}
                          id="briefing-contato"
                          className="field"
                          autoComplete="email"
                          inputMode="email"
                          value={state.contact}
                          maxLength={120}
                          aria-invalid={errors.contact ? true : undefined}
                          aria-describedby={errors.contact ? "briefing-contato-erro" : "briefing-contato-dica"}
                          onChange={(event) => {
                            briefingStore.set({ contact: event.target.value });
                            if (errors.contact) setErrors((current) => ({ ...current, contact: undefined }));
                          }}
                          placeholder="voce@empresa.com ou (99) 99999-9999"
                        />
                      </Field>
                    </div>
                    <div className="sm:col-span-2">
                      <Field
                        id="briefing-resumo"
                        label="Resumo rápido"
                        hint={`${state.summary.length}/${SUMMARY_MAX} caracteres`}
                        error={errors.summary}
                      >
                        <textarea
                          id="briefing-resumo"
                          className="field"
                          value={state.summary}
                          maxLength={SUMMARY_MAX}
                          rows={4}
                          aria-describedby={errors.summary ? "briefing-resumo-erro" : "briefing-resumo-dica"}
                          onChange={(event) => briefingStore.set({ summary: event.target.value })}
                          placeholder="O que você vende, para quem e o que espera do projeto."
                        />
                      </Field>
                    </div>
                  </div>
                </fieldset>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Honeypot: invisível para humanos, irresistível para bots */}
        <div aria-hidden="true" className="sr-only">
          <label htmlFor="briefing-website">Website</label>
          <input
            id="briefing-website"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(event) => setHoneypot(event.target.value)}
          />
        </div>

        <div className="mt-10 border-t border-line pt-6">
          <p className="label-mono min-h-4 text-subtle">
            {summaryParts.length > 0 ? summaryParts.join(" · ") : "Nenhuma opção selecionada ainda"}
          </p>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() => {
                if (step > 0) goTo(step - 1);
              }}
              aria-disabled={step === 0 ? true : undefined}
              className="btn btn-quiet justify-start gap-2 px-0 aria-disabled:cursor-default aria-disabled:opacity-30"
            >
              <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
              Voltar
            </button>

            {isLast ? (
              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={submitForm}
                  aria-disabled={status === "submitting" ? true : undefined}
                  className="btn btn-ghost btn-lg btn-wrap aria-disabled:cursor-progress"
                >
                  {status === "submitting" ? (
                    <LoaderCircle size={16} strokeWidth={1.5} aria-hidden="true" className="animate-spin" />
                  ) : (
                    <Send size={16} strokeWidth={1.5} aria-hidden="true" />
                  )}
                  {status === "submitting" ? "Enviando…" : "Enviar por formulário"}
                </button>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onWhatsAppClick}
                  data-cursor="WHATSAPP"
                  data-testid="briefing-whatsapp"
                  className="btn btn-primary btn-lg btn-wrap"
                >
                  <WhatsAppIcon size={16} className="shrink-0" />
                  <ButtonLabel>Enviar briefing no WhatsApp</ButtonLabel>
                  <NewTabHint />
                </a>
              </div>
            ) : (
              <button type="submit" className="btn btn-primary btn-lg btn-wrap">
                <ButtonLabel>Próximo</ButtonLabel>
                <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Região viva sempre presente (se nascesse junto com o texto, o anúncio falharia). */}
          <div role="status" className="[&>*]:mt-6">
            {status === "sent" && (
              <p className="flex items-start gap-3 border border-white p-4 text-fg">
                <Check size={18} strokeWidth={1.5} aria-hidden="true" className="mt-0.5 shrink-0" />
                Briefing enviado. Vou responder pelo contato informado em breve.
              </p>
            )}
            {showWhatsAppFallback && (
              <div ref={resultRef} tabIndex={-1} className="border border-white p-5 focus:outline-none">
                <p className="text-pretty text-fg">
                  {status === "fallback"
                    ? "O envio por e-mail ainda não está ativo neste site. Envie o mesmo briefing pelo WhatsApp com 1 clique:"
                    : status === "rate-limited"
                      ? "Muitos envios em sequência. Tente de novo em alguns minutos ou envie agora pelo WhatsApp:"
                      : "Não consegui enviar agora. Seu briefing já está pronto para o WhatsApp:"}
                </p>
                <span className="attention mt-4 flex w-full sm:inline-flex sm:w-auto">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="WHATSAPP"
                    className="btn btn-primary btn-lg btn-wrap w-full"
                  >
                    <WhatsAppIcon size={16} />
                    Enviar no WhatsApp
                    <NewTabHint />
                  </a>
                </span>
              </div>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
