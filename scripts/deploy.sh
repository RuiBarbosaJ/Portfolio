#!/usr/bin/env bash
# Deploy do portfólio na VPS: atualiza o código, gera a imagem, sobe os
# serviços do compose.yaml e espera o app responder em /api/health.
#
# Uso (de qualquer pasta — o script trabalha na raiz do repositório):
#   scripts/deploy.sh             # git pull --ff-only + build + up
#   scripts/deploy.sh --no-pull   # usa o código que já está na pasta
#
# Pré-requisitos: Docker Engine com os plugins compose e buildx, e o arquivo .env
# na raiz (cp .env.example .env). O .env decide como o site vai ao ar:
#   COMPOSE_FILE=compose.yaml:compose.vps.yaml  → VPS com Traefik + túnel (kit)
#   COMPOSE_PROFILES=tunnel | proxy             → alternativas para outros servidores
# A espera usa o status de saúde do container (docker inspect), então funciona
# mesmo sem nenhuma porta publicada.
set -euo pipefail

# Tempo máximo (segundos) para o container "web" ficar healthy.
HEALTH_TIMEOUT="${HEALTH_TIMEOUT:-120}"

die() {
  echo "ERRO: $*" >&2
  exit 1
}

usage() {
  sed -n '5,7p' "${BASH_SOURCE[0]}" | sed 's/^#//'
}

# Mostra os últimos logs do app e encerra com erro.
fail_with_logs() {
  echo "ERRO: $*" >&2
  echo "---- docker compose logs --tail=80 web ----" >&2
  docker compose logs --tail=80 web >&2 || true
  exit 1
}

pull=1
for arg in "$@"; do
  case "$arg" in
    --no-pull) pull=0 ;;
    -h | --help) usage; exit 0 ;;
    *) usage >&2; die "opção desconhecida: $arg" ;;
  esac
done

# Raiz do repositório = pasta acima de scripts/.
cd "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")/.."

# ── Pré-requisitos ─────────────────────────────────────────────────────────
command -v docker >/dev/null 2>&1 \
  || die "docker não encontrado. Instale o Docker Engine: https://docs.docker.com/engine/install/ubuntu/"
docker compose version >/dev/null 2>&1 \
  || die "plugin 'docker compose' não encontrado (pacote docker-compose-plugin)."
docker info >/dev/null 2>&1 \
  || die "sem acesso ao Docker. Adicione o usuário ao grupo docker (sudo usermod -aG docker \$USER) e entre de novo."
[[ -f .env ]] \
  || die "arquivo .env não encontrado em $PWD. Crie a partir do exemplo: cp .env.example .env (e preencha)."
docker buildx version >/dev/null 2>&1 \
  || echo "AVISO: plugin buildx ausente (pacote docker-buildx-plugin): o build usa o builder antigo, mais lento e sem cache entre deploys." >&2

# Confere a configuração escolhida no .env antes de gastar tempo com o build.
# (`docker compose config` também valida os arquivos compose e o .env.)
services="$(docker compose config --services)"
config="$(docker compose config)"
if grep -q 'traefik.enable: "true"' <<<"$config"; then
  # Kit da VPS: Traefik + túnel já rodam em outra stack, na rede externa "proxy".
  docker network inspect proxy >/dev/null 2>&1 \
    || die "rede Docker 'proxy' não encontrada: suba antes a stack do Traefik/túnel da VPS."
  if grep -qxE 'tunnel|caddy' <<<"$services"; then
    die "com o compose.vps.yaml, deixe COMPOSE_PROFILES vazio: Traefik e túnel já existem na VPS (e o caddy publicaria 80/443, que passam por cima do UFW)."
  fi
else
  if grep -qx tunnel <<<"$services" && grep -q 'TUNNEL_TOKEN: ""' <<<"$config"; then
    die "perfil tunnel ativo, mas CLOUDFLARE_TUNNEL_TOKEN está vazio no .env."
  fi
  if grep -qx caddy <<<"$services"; then
    grep -q 'SITE_DOMAIN: ""' <<<"$config" \
      && die "perfil proxy ativo, mas SITE_DOMAIN está vazio no .env."
    [[ -f deploy/certs/origin.pem && -f deploy/certs/origin.key ]] \
      || die "perfil proxy ativo, mas faltam deploy/certs/origin.pem e/ou deploy/certs/origin.key."
  fi
  if ! grep -qxE 'tunnel|caddy' <<<"$services"; then
    echo "AVISO: sem compose.vps.yaml nem perfil tunnel/proxy no .env: só o web sobe, sem acesso público." >&2
  fi
fi
if grep -q 'NEXT_PUBLIC_SITE_URL: ""' <<<"$config"; then
  echo "AVISO: NEXT_PUBLIC_SITE_URL vazio no .env: canonical, sitemap e OpenGraph vão usar http://localhost:3000." >&2
fi

# ── Código ─────────────────────────────────────────────────────────────────
if (( pull )); then
  echo "==> git pull --ff-only"
  git pull --ff-only
fi

# Versão exibida em /api/health: commit atual ("manual" fora de um clone git).
APP_VERSION="$(git rev-parse --short HEAD 2>/dev/null || echo manual)"
export APP_VERSION

# ── Build e subida ─────────────────────────────────────────────────────────
echo "==> Build da imagem (APP_VERSION=$APP_VERSION)"
docker compose build web

echo "==> Subindo os serviços"
# Com o perfil tunnel/proxy, o próprio `up` já espera o web ficar healthy.
docker compose up -d --remove-orphans || fail_with_logs "falha no docker compose up."

container="$(docker compose ps -q web)"
[[ -n "$container" ]] || fail_with_logs "container do web não encontrado."

printf '==> Aguardando o web ficar healthy (até %ss) ' "$HEALTH_TIMEOUT"
deadline=$(( SECONDS + HEALTH_TIMEOUT ))
while :; do
  status="$(docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' "$container" 2>/dev/null || echo desconhecido)"
  case "$status" in
    healthy) echo " ok"; break ;;
    unhealthy | exited | dead) echo " $status"; fail_with_logs "o web ficou '$status'." ;;
  esac
  if (( SECONDS >= deadline )); then
    echo " $status"
    fail_with_logs "o web não ficou healthy em ${HEALTH_TIMEOUT}s."
  fi
  printf '.'
  sleep 2
done

echo "==> /api/health"
health="$(docker compose exec -T web wget -qO- http://127.0.0.1:3000/api/health 2>/dev/null || true)"
echo "${health:-(sem resposta)}"

# Remove só imagens antigas DESTE projeto que ficaram sem tag após o build
# (não mexe em imagens de outros projetos da VPS).
echo "==> Limpando imagens antigas do app"
docker image prune -f --filter "label=org.opencontainers.image.title=rui-portfolio"

docker compose ps

version="$(sed -n 's/.*"version":"\([^"]*\)".*/\1/p' <<<"$health")"
echo "==> No ar: versão ${version:-desconhecida} (commit $APP_VERSION)"
