import { siteConfig } from "@/data/site-config";

/**
 * Camada de envio de e-mail do formulário.
 *
 * Provider atual: Resend via REST (fetch, zero dependências).
 * Ponto de extensão SMTP: instale `nodemailer`, crie `sendWithSmtp()` usando
 * SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASS e retorne-o em `resolveProvider()`.
 */

export interface MailMessage {
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}

export type MailResult =
  | { ok: true }
  | { ok: false; reason: "not_configured" | "provider_error" };

type Provider = (message: MailMessage) => Promise<MailResult>;

async function sendWithResend(message: MailMessage): Promise<MailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { ok: false, reason: "not_configured" };

  const to = process.env.CONTACT_TO_EMAIL || siteConfig.contact.email;
  const from =
    process.env.CONTACT_FROM_EMAIL || "Portfólio Rui Barbosa <onboarding@resend.dev>";

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: message.subject,
        text: message.text,
        html: message.html,
        ...(message.replyTo ? { reply_to: message.replyTo } : {}),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    return response.ok ? { ok: true } : { ok: false, reason: "provider_error" };
  } catch {
    return { ok: false, reason: "provider_error" };
  }
}

function resolveProvider(): Provider | null {
  if (process.env.RESEND_API_KEY) return sendWithResend;
  // if (process.env.SMTP_HOST) return sendWithSmtp;
  return null;
}

export function isMailConfigured(): boolean {
  return resolveProvider() !== null;
}

export async function sendMail(message: MailMessage): Promise<MailResult> {
  const provider = resolveProvider();
  if (!provider) return { ok: false, reason: "not_configured" };
  return provider(message);
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
