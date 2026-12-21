/**
 * GET /api/health
 *
 * Healthcheck do container (compose.yaml) e do scripts/deploy.sh.
 * `version` = commit em produção: APP_VERSION (definido no build da imagem
 * Docker) ou, na Vercel, o commit do deploy (VERCEL_GIT_COMMIT_SHA).
 * Sempre dinâmico e sem cache: precisa refletir o processo que está no ar.
 */
export const dynamic = "force-dynamic";

const version =
  process.env.APP_VERSION ??
  process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ??
  "dev";

export function GET() {
  return Response.json(
    {
      ok: true,
      version,
      uptime: Math.round(process.uptime()),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
