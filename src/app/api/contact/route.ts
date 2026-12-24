import { NextResponse } from "next/server";
import { formatBriefing, isEmail } from "@/lib/briefing";
import { contactRequestSchema, fieldErrorsOf } from "@/lib/briefing-schema";
import { escapeHtml, sendMail } from "@/lib/mailer";
import { clientIp, rateLimit } from "@/lib/rate-limit";

/**
 * POST /api/contact
 *
 * Contrato de resposta (o front sempre oferece WhatsApp como alternativa):
 *  200 { ok: true,  code: "SENT" }
 *  200 { ok: false, code: "EMAIL_NOT_CONFIGURED" | "EMAIL_FAILED" }  ← nunca 500
 *  400 { ok: false, code: "BAD_REQUEST" }
 *  413 { ok: false, code: "PAYLOAD_TOO_LARGE" }
 *  422 { ok: false, code: "INVALID", fieldErrors }
 *  429 { ok: false, code: "RATE_LIMITED" }
 */

const MAX_BODY_CHARS = 12_000;
/** Humanos levam mais que isso para preencher o configurador; bots não. */
const MIN_FILL_MS = 2_500;

export type ContactResponseCode =
  | "SENT"
  | "EMAIL_NOT_CONFIGURED"
  | "EMAIL_FAILED"
  | "BAD_REQUEST"
  | "PAYLOAD_TOO_LARGE"
  | "INVALID"
  | "RATE_LIMITED";

function json(
  body: { ok: boolean; code: ContactResponseCode; fieldErrors?: Record<string, string[] | undefined> },
  init?: ResponseInit,
) {
  return NextResponse.json(body, {
    ...init,
    headers: { "Cache-Control": "no-store", ...(init?.headers ?? {}) },
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function POST(request: Request) {
  const limit = rateLimit(`contact:${clientIp(request.headers)}`, {
    limit: 5,
    windowMs: 10 * 60_000,
  });
  if (!limit.allowed) {
    return json(
      { ok: false, code: "RATE_LIMITED" },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return json({ ok: false, code: "BAD_REQUEST" }, { status: 400 });
  }
  if (raw.length > MAX_BODY_CHARS) {
    return json({ ok: false, code: "PAYLOAD_TOO_LARGE" }, { status: 413 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return json({ ok: false, code: "BAD_REQUEST" }, { status: 400 });
  }
  if (!isRecord(payload)) {
    return json({ ok: false, code: "BAD_REQUEST" }, { status: 400 });
  }

  // Honeypot + armadilha de tempo: responde "sucesso" sem enviar nada (não alerta o bot).
  const honeypot = typeof payload.website === "string" ? payload.website.trim() : "";
  const elapsedMs = typeof payload.elapsedMs === "number" ? payload.elapsedMs : null;
  if (honeypot !== "" || (elapsedMs !== null && elapsedMs < MIN_FILL_MS)) {
    return json({ ok: true, code: "SENT" });
  }

  const parsed = contactRequestSchema.safeParse(payload);
  if (!parsed.success) {
    return json(
      { ok: false, code: "INVALID", fieldErrors: fieldErrorsOf(parsed.error) },
      { status: 422 },
    );
  }

  const briefing = parsed.data;
  const text = formatBriefing(briefing, "plain");
  const html = `<!doctype html><html lang="pt-BR"><body style="margin:0;padding:24px;background:#000;color:#fff"><pre style="margin:0;font:14px/1.6 ui-monospace,SFMono-Regular,Menlo,monospace;white-space:pre-wrap">${escapeHtml(text)}</pre></body></html>`;

  const result = await sendMail({
    subject: `Novo briefing — ${briefing.name.replace(/[\r\n]+/g, " ")}`,
    text,
    html,
    replyTo: isEmail(briefing.contact) ? briefing.contact : undefined,
  });

  if (result.ok) return json({ ok: true, code: "SENT" });
  return json({
    ok: false,
    code: result.reason === "not_configured" ? "EMAIL_NOT_CONFIGURED" : "EMAIL_FAILED",
  });
}
