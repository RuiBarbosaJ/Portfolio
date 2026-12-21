/**
 * GET /api/health
 *
 * Healthcheck do container (compose.yaml) e do scripts/deploy.sh.
 * `version` = commit em produção (APP_VERSION, definido no build da imagem).
 * Sempre dinâmico e sem cache: precisa refletir o processo que está no ar.
 */
export const dynamic = "force-dynamic";

export function GET() {
  return Response.json(
    {
      ok: true,
      version: process.env.APP_VERSION ?? "dev",
      uptime: Math.round(process.uptime()),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
