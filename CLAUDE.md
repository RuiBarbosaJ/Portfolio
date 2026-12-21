# CLAUDE.md — Portfólio Rui Barbosa (v2 · Sci-Fi Clean monocromático)

Portfólio comercial de **Rui Barbosa** (desenvolvedor web e criador de produtos
digitais). Objetivo: converter visitas em orçamentos via WhatsApp/formulário.
Padrão de acabamento: Awwwards/FWA, 60 FPS, zero erro de console. Copy em **PT-BR**.
Respostas ao Rui em PT-BR.

> Skills do projeto (leia antes de mexer em visual ou QA):
> - `.claude/skills/scifi-monochrome-art-direction/SKILL.md`
> - `.claude/skills/cross-device-webgl-qa/SKILL.md`

Regras gerenciadas pelo Next.js (o `next dev` escreve e restaura este arquivo; commite junto):
@AGENTS.md

## Comandos

```bash
npm run dev          # desenvolvimento (Turbopack)
npm run check        # typecheck + lint + build — precisa passar limpo
npm run build && npx next start -p 3100       # servidor de produção p/ QA
BASE_URL=http://localhost:3100 npm run qa      # QA Playwright (desktop/mobile/320/reduced-motion)
```

Encerre o servidor iniciado em background ao terminar o QA (nunca derrube processos
de outros projetos — confira o `cwd` antes de matar qualquer `next-server`).

## Stack (versões reais)

| Camada | Versão | Notas |
|---|---|---|
| Next.js (App Router, Turbopack) | 16.5.3 | `output: standalone` só quando `NEXT_OUTPUT=standalone` (Docker) |
| React | 19.3.1 | |
| TypeScript | ~5.9 (strict) | |
| Tailwind CSS | 4.3 | config **CSS-first** em `src/app/globals.css` (`@theme`, `@utility`, `@custom-variant`); não existe `tailwind.config` |
| three | **^0.182 (fixado)** | R3F 9.8 instancia `THREE.Clock`, depreciado a partir do r183 → aviso no console. Só subir quando o R3F migrar para `THREE.Timer` |
| @react-three/fiber / drei | 9.8 / 10.7 | drei usado só para `PerformanceMonitor` |
| GSAP + ScrollTrigger | 3.15 | registro único em `src/lib/gsap.ts` |
| Lenis | 1.3 (`lenis/react`) | só em ponteiro fino; desligado em touch e reduced motion |
| motion | 15 | |
| lucide-react | 1.x | sem ícones de marca → `src/components/icons/brand-icons.tsx` |
| zod | 4 | schema carregado sob demanda no cliente (`briefing-schema.ts`) |
| ESLint | **9** (flat config) | não subir p/ 10: `eslint-plugin-react` 7.37 (dentro do `eslint-config-next`) aceita só até ESLint 9 |
| playwright-core | 1.66 | QA usa o Chrome do sistema (`/usr/bin/google-chrome`) |

## Estrutura

```
src/
  app/            layout (SEO, fontes locais, JSON-LD), page, not-found, robots, sitemap,
                  manifest, icon/apple-icon/opengraph/twitter (ImageResponse), api/contact
  data/           ← TODO o conteúdo editável vive aqui
    site-config.ts   nome, contatos (WhatsApp/e-mail/Instagram), URL do site, nav, currículo
    services.ts      serviços (cards + configurador)
    projects.ts      cases + capas (coverImage) + filtros
    process.ts       etapas do processo
    briefing-options.ts  opções de prazo/investimento do configurador
  components/
    layout/       header, footer
    sections/     hero, marquee, services, process, contact, site-blueprint…
    projects/     grid, drawer (<dialog>), capas procedurais
    contact/      configurador (WhatsApp + formulário), contato direto
    three/        canvas do metal líquido, shaders GLSL, fallback CSS, ErrorBoundary
    ui/           cursor, magnetic, preloader, reveal, copy-button…
  hooks/          use-device-capability (tiers), use-render-activity, use-liquid-distortion
  lib/            whatsapp (links wa.me), mailer (Resend), rate-limit, briefing*, scroll, og, cn
scripts/qa.mjs    suíte de QA cross-device
```

Regra: **contatos, links, projetos, serviços e processo vivem em `src/data/*`** (nunca duplicados
em componentes). Microcopy de uma seção pode ficar como constante no topo do próprio componente
(ex.: `HEADLINE` no hero). Não incluir histórico de empresas / experiência CLT em nenhuma parte do site
(por isso `resume: null` — o PDF de currículo da v1 lista empregos CLT e saiu do `public/`).

## Acessibilidade (obrigatório em qualquer aparelho)

- WCAG 2.2 AA: texto informativo ≥ 4,5:1 (por isso `subtle` é `#808080`); alvos ≥ 44×44.
- Reflow: zero rolagem horizontal de 320px a 1920px+; texto ampliado nunca pode ser cortado —
  `whitespace-nowrap` + `overflow-hidden` só com alternativa (quebra, 1 coluna, `overflow-wrap`).
- Foco: âncoras internas movem o foco para a seção (`AnchorFocus` em `providers/`), menu e
  drawer prendem o foco e fecham com Esc, `:focus-visible` sempre visível. O foco **nunca** pode
  cair no `<body>`: botão que some ou trava usa `aria-disabled` + guarda no handler (não `disabled`),
  o passo 4 do configurador foca o Nome, o resultado do envio fica numa região `role="status"`
  sempre montada, o drawer abre focando o título e "Quero um projeto assim" foca o configurador.
- Movimento > 5 s (WCAG 2.2.2): tecla "Pausar animações" (`ui/motion-toggle.tsx`, header no
  desktop, menu no mobile) grava `<html data-motion="paused">` + localStorage (aplicado antes da
  pintura por `lib/motion-boot.ts`). O CSS pausa **só os loops** (lista no fim do `globals.css`)
  e o WebGL congela após a entrada. Loop novo em CSS → acrescente o seletor nessa lista.
- Links `target="_blank"`: `<NewTabHint />` (ou `NEW_TAB_SUFFIX` em `aria-label`). Nomes repetidos
  ("Visitar projeto") levam o nome do projeto em `sr-only`.
- Headline do hero: versos **sem** `whitespace-nowrap` (com espaçamento de texto do 1.4.12 eles
  quebram em vez de serem cortados); o tamanho por `vw/svh` garante 1 linha por verso no padrão.
  Títulos `text-display` longos usam `[overflow-wrap:anywhere]` (nunca `hyphens-auto`, que mudaria
  a quebra normal). Capas procedurais são decorativas (`aria-hidden`).
- `forced-colors`: o cursor customizado não monta (`DeviceCapability.forcedColors`), botões e
  teclas ganham borda explícita, decoração (ecos, mira) some.
- `prefers-contrast: more` sobe `muted`/`subtle`/linhas; `prefers-reduced-motion` zera animações,
  WebGL, Lenis e cursor.
- Variant `short:` (`max-height: 56rem`) para notebooks baixos (1366×768): esconde o que colide
  com a headline (2ª linha do HUD). Celular deitado (`max-height: 30rem`): o HUD inteiro some.

## Direção de arte (resumo — detalhes na skill)

- **Paleta estrita P&B.** `@theme` começa com `--color-*: initial`; só existem os tokens:
  `void #000` · `abyss #050505` · `surface #0a0a0a` · `surface-2 #111` · `fg #fff` ·
  `muted #a3a3a3` · `subtle #808080` (AA: 5,3:1 sobre preto) · `line rgba(255,255,255,.10)` ·
  `line-strong .28` · escala `metal-50…900`. Classes de cor do Tailwind fora disso não existem
  (de propósito). Não volte o `subtle` para tons mais escuros: abaixo de `#7a7a7a` reprova AA.
- **CTAs do hero = painel de teclas** (`src/components/sections/hero-deck.tsx`): legenda em
  cima, ação embaixo, hairlines por `gap` sobre fundo opaco, tecla principal branca com a mira
  "Target Lock" por dentro. Layout: 1 coluna < 352px · 2 colunas · 3 teclas (sm) · faixa única (lg).
- **Tipografia:** Syne 700/800 (display), Inter (texto), Geist Mono (labels `label-mono`,
  tracking .18em, caixa alta) — via `next/font/google` (auto-hospedadas no build). Os `.woff`
  em `src/assets/fonts` servem só às imagens OG (Satori não aceita woff2).
- **Proibido:** neon, gradientes coloridos, glassmorphism pesado, emojis, sombras coloridas,
  layout de template (hero centralizado genérico + 3 cards iguais), ícones de marca coloridos.
- Easing padrão `--ease-out-expo`; animar só `transform`/`opacity`/`scale`/`translate`.

## WebGL — orçamento de performance

- Canvas carregado via `dynamic(..., { ssr: false })` + `WebGLErrorBoundary`; `webglcontextlost`
  → fallback CSS (`.metal-orb`). **Nunca tela preta.**
- Tiers (`useDeviceCapability`, override `?tier=high|medium|low`):
  - `high`: icosfera detail 64, MSAA, DPR 1–1.75, shader com 3ª oitava de ruído.
  - `medium`: detail 34, sem MSAA, DPR 1–1.25.
  - `low` (sem WebGL, reduced motion, save-data, ≤2 threads ou ≤2 GB): **zero WebGL**, orbe CSS.
- `PerformanceMonitor` ajusta DPR em tempo real; `frameloop="never"` fora do viewport ou com aba oculta.
- Sem texturas, sem pós-processamento, sem sombras. `dispose()` de geometria/material no unmount.
- Referência medida: chunk lazy do three ≈ 242 KB gz; JS inicial ≈ 300 KB gz. Não crescer sem motivo.

## Cursor "Target Lock" (`src/components/ui/custom-cursor.tsx`)

- Só monta com `(pointer: fine)`, sem `pointer: coarse` e sem reduced motion. Em touch: nada.
- Raiz `popover="manual"` na **top layer** (fica acima de `<dialog>` modal; um MutationObserver
  re-eleva o popover quando um dialog abre). `mix-blend-mode: difference`.
- Física: 4 cantos com molas próprias (Euler semi-implícito, subpassos fixos de 1/120 s →
  idêntico em qualquer FPS); o rAF dorme quando tudo assenta.
- API por atributos:
  - `data-cursor="TEXTO"` → etiqueta exibida na trava (ex.: `ORÇAMENTO`, `VER CASE`).
  - `data-cursor-frame="<id>"` → a mira enquadra outro elemento (ex.: o card inteiro).
  - Alvos automáticos: `a[href]`, `button`, `[role=button]`, `label.chip`, `summary`, `[data-cursor]`.

## Armadilhas conhecidas (já custaram bugs)

- `cn()` (`src/lib/cn.ts`) **não faz merge** de classes Tailwind: `inline-flex` + `hidden` →
  vence a ordem do CSS. Em `<Magnetic>`, passar `className` substitui o default `inline-flex`
  (inclua a classe de display você mesmo).
- Itens de grid/flex com texto longo (e-mail, botões) precisam de `min-w-0`; botões que podem
  quebrar linha usam `.btn-wrap`. Medir overflow em 320px.
- Syne 800 é muito mais larga que a 700 (razão largura/fonte de "RUI BARBOSA": 10.98 vs 7.40).
- Contorno de texto: não usar `-webkit-text-stroke` com Syne (mostra contornos internos dos glifos);
  usar o filtro SVG `feMorphology` (ver `EchoFilters` no hero).
- `text-shadow` dentro de máscaras `overflow-hidden` (`.hero-line`) é cortado.
- Âncoras com Lenis continuam rolando após o clique: em testes, espere o scroll assentar.
- O Lenis **desconta sozinho** `scroll-margin-top` do alvo e `scroll-padding-top` do `<html>`.
  O recuo do header vive só no `html { scroll-padding-top: var(--header-offset) }`; não passe
  `offset` ao Lenis (somava 2× e a seção parava 176px abaixo do topo). `window.scrollTo` com
  coordenada não aplica scroll-padding → `scrollToTarget` desconta o header no ramo nativo.
- O cabeçalho sticky do drawer de case usa fundo opaco (`bg-abyss`) — com transparência o
  texto rolando por baixo vazava.

## Contato e API

- WhatsApp oficial: `5599991722391` → links gerados em `src/lib/whatsapp.ts`
  (`https://wa.me/5599991722391?text=…`). E-mail: `ruibarbosadev@gmail.com`. Instagram `@rrui.barbosa`.
- `POST /api/contact`: honeypot (`website`) + tempo mínimo de preenchimento (2,5 s) + rate limit
  em memória (5 envios / 10 min por IP) + limite de payload. **Nunca responde 500**: sem
  `RESEND_API_KEY` → `200 { ok:false, code:"EMAIL_NOT_CONFIGURED" }` e a UI destaca o WhatsApp.

## Domínio / SEO

- URL do site vem de env: `NEXT_PUBLIC_SITE_URL` → `NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL`
  → `http://localhost:3000`. Nunca hardcodar domínio. O domínio próprio (Registro.br) ainda
  será comprado — passo a passo no README.
- `lang="pt-BR"`, metadata completa, OG/Twitter gerados, robots, sitemap, manifest, 404 própria.

## Deploy (VPS + Cloudflare)

- Produção = imagem Docker (`Dockerfile`, Next standalone, usuário não-root) na VPS do Rui, atrás
  do **Traefik + túnel Cloudflare que já rodam lá** (rede docker externa `proxy`). Portas 80/443
  ficam fechadas; o túnel leva cada hostname para `http://traefik:80` e o Traefik escolhe o
  container pelo `Host()`.
- `compose.yaml` (base) + `compose.vps.yaml` (overlay: rede `proxy`, labels do Traefik para
  `${SITE_DOMAIN}`, 301 de `www` → domínio raiz, `ports: !reset []`). O `.env` da VPS (modo 600,
  fora do git) escolhe os dois com `COMPOSE_FILE=compose.yaml:compose.vps.yaml`.
- `NEXT_PUBLIC_SITE_URL` entra no **build** (é embutida no bundle): mudar o domínio = rebuild.
- Atualizar: `./scripts/deploy.sh` na pasta do projeto (pull ff-only → build → up → espera `healthy`
  via `/api/health`). Passo a passo e checklist no README.
- Nessa VPS **nunca** publicar porta nem subir cloudflared/Caddy próprios (os perfis `tunnel` e
  `caddy` do compose são alternativas para outro servidor). IP do visitante = `CF-Connecting-IP`.
- O repositório é **público**: nada de IP, usuário, token ou nome de outro projeto em arquivo.
- Cloudflare: Email Address Obfuscation e Rocket Loader **desligados** (reescrevem o HTML e
  quebram a hidratação do React).

## Protocolo de QA (resumo — detalhes na skill)

1. `npm run check` limpo (0 erros, 0 avisos).
2. `npm run build && npx next start -p 3100` em background; `BASE_URL=http://localhost:3100 npm run qa`.
3. Aprovação exige: console limpo (0 erros/avisos/hidratação), zero overflow horizontal
   (1440, 390 e 320), headline inteira no 1º viewport, touch targets ≥ 44×44, link `wa.me`
   correto, fallback da API, drawer/dialog/Esc, reduced motion sem WebGL.
4. Revisar visualmente os PNGs em `qa-artifacts/` (gitignored). Encerrar o servidor.

## Git

- `backup/portfolio-v1` = v1 intacta (f51c772). Trabalho da v2 em `feat/scifi-monochrome-v2`.
- Commit/push só quando o Rui pedir. Nunca commitar `.env*` (só `.env.example`).

## Nota de ferramentas

Na criação da v2, os MCPs Context7, Sequential Thinking e Playwright não estavam disponíveis
na sessão. Substitutos usados: API REST do Context7 via `curl` (docs atuais das libs),
`playwright-core` + Chrome do sistema (`scripts/qa.mjs`) e planejamento interno.
Se os MCPs estiverem ativos, prefira-os.
