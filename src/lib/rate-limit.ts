/**
 * Rate limit simples em memória (janela fixa por IP).
 * Suficiente para um portfólio: em serverless (Vercel) cada instância tem
 * sua própria memória, então o limite é "best effort". Para tráfego alto,
 * troque por Upstash/Redis mantendo a mesma assinatura.
 */

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();
const MAX_KEYS = 5_000;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function rateLimit(
  key: string,
  { limit, windowMs }: { limit: number; windowMs: number },
): RateLimitResult {
  const now = Date.now();

  if (buckets.size > MAX_KEYS) {
    for (const [storedKey, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(storedKey);
    }
  }

  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, retryAfterSeconds: 0 };
  }

  current.count += 1;
  const allowed = current.count <= limit;
  return {
    allowed,
    remaining: Math.max(0, limit - current.count),
    retryAfterSeconds: allowed ? 0 : Math.ceil((current.resetAt - now) / 1000),
  };
}

/**
 * IP do visitante (chave do rate limit). Produção: VPS atrás do Cloudflare.
 *
 * Ordem de confiança:
 * 1. `CF-Connecting-IP` — o Cloudflare SOBRESCREVE este cabeçalho com o IP de
 *    quem conectou na borda; o valor enviado pelo visitante é descartado.
 *    Confiável porque a origem não fica exposta (túnel sem portas abertas; no
 *    plano B com Caddy, firewall/Authenticated Origin Pulls só aceitam o Cloudflare).
 *    Na Vercel (`VERCEL=1`) não há Cloudflare na frente: lá esse cabeçalho é um
 *    cabeçalho comum, forjável, e fica de fora.
 * 2. `X-Real-IP` — definido pela plataforma (a Vercel sobrescreve o do cliente)
 *    ou por um proxy reverso próprio (Traefik/nginx/Caddy).
 * 3. ÚLTIMO item do `X-Forwarded-For` — cada proxy ANEXA quem falou com ele.
 *    O PRIMEIRO item é o que o cliente mandou e pode ser forjado à vontade (o
 *    Cloudflare anexa ao XFF recebido em vez de substituí-lo); usá-lo deixaria
 *    qualquer um burlar o limite trocando o cabeçalho a cada envio.
 * 4. "unknown" — sem nenhum IP, todos dividem o mesmo balde (mais restritivo).
 */
const TRUSTED_IP_HEADERS = process.env.VERCEL
  ? ["x-real-ip"]
  : ["cf-connecting-ip", "x-real-ip"];

export function clientIp(headers: Headers): string {
  for (const name of TRUSTED_IP_HEADERS) {
    const ip = headers.get(name)?.trim();
    if (ip) return ip;
  }

  const hops = (headers.get("x-forwarded-for") ?? "")
    .split(",")
    .map((hop) => hop.trim())
    .filter(Boolean);
  return hops[hops.length - 1] ?? "unknown";
}
