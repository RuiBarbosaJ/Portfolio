# syntax=docker/dockerfile:1
# Build de produção para VPS/Docker (saída standalone do Next.js).
#
# Caminho normal na VPS: scripts/deploy.sh (usa compose.yaml + overlays).
# Manual:
#   docker build --build-arg NEXT_PUBLIC_SITE_URL=https://seudominio.com.br \
#     --build-arg APP_VERSION=$(git rev-parse --short HEAD) -t rui-portfolio .
#   docker run -p 127.0.0.1:3000:3000 -e RESEND_API_KEY=... rui-portfolio
# (NEXT_PUBLIC_* entra no bundle no build; RESEND_* etc. são lidas em runtime.)

FROM node:22-alpine AS base
# Rótulo usado pelo scripts/deploy.sh para limpar só imagens antigas deste app.
LABEL org.opencontainers.image.title="rui-portfolio"

FROM base AS deps
WORKDIR /app
RUN apk add --no-cache libc6-compat
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM base AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
ENV NEXT_OUTPUT=standalone
ARG NEXT_PUBLIC_SITE_URL=""
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# public/ pode não existir num clone novo (o git não guarda pasta vazia).
RUN mkdir -p public
RUN npm run build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
# Único diretório gravável em runtime (cache do otimizador de imagens). Com o
# FS somente leitura do compose, vira volume e herda este dono.
RUN mkdir -p .next/cache && chown nextjs:nodejs .next/cache
# Commit em produção, exibido em /api/health. Declarado por último para que
# trocar de versão não invalide o cache das camadas acima.
ARG APP_VERSION=dev
ENV APP_VERSION=$APP_VERSION
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
