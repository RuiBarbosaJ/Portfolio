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
BASE_URL=http://localhost:3100 npm run qa      # QA Playwright (QA_ONLY=<partes> roda só uma parte)
```

Porta 3100 ocupada (outra sessão, outra pasta)? Use outra e ajuste o `BASE_URL`: o QA recusa um
servidor local que não seja o desta build. Encerre o servidor iniciado em background ao terminar o
QA (nunca derrube processos de outros projetos — confira o `cwd` antes de matar qualquer `next-server`).

## Stack (versões reais)

| Camada | Versão | Notas |
|---|---|---|
| Next.js (App Router, Turbopack) | 16.5.3 | `output: standalone` só quando `NEXT_OUTPUT=standalone` (Docker) |
| React | 19.3.1 | |
| TypeScript | ~5.9 (strict) | |
| Tailwind CSS | 4.3 | config **CSS-first** em `src/app/globals.css` (`@theme`, `@utility`, `@custom-variant`); não existe `tailwind.config` |
| three | **^0.182 (fixado)** | orbe de metal líquido do banner do hero (ver WebGL). R3F 9.8 instancia `THREE.Clock`, depreciado a partir do r183 → aviso no console. Só subir quando o R3F migrar para `THREE.Timer` |
| @react-three/fiber / drei | 9.8 / 10.7 | orbe do banner; drei só para `PerformanceMonitor` |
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
    site-config.ts   nome, perfil (tagline, `offer` = o que ele faz, foto), contatos (WhatsApp/e-mail/
                     Instagram), URL, nav, currículo
    services.ts      serviços (lista + configurador; `quote` = o problema na voz do cliente, `goal` =
                     objetivo que o serviço já responde)
    projects.ts      cases + capas (coverImage) + filtros
    journey.ts       trajetória: experiência + formação (sem datas)
    tools.ts         ferramentas da faixa (logos no sprite public/icons/tools.svg)
    briefing-options.ts  opções de objetivo do configurador (3 passos: serviços, objetivo, dados)
  components/
    layout/       header, footer
    sections/     hero, hero-social, marquee, services (service-index = lista, service-drawing =
                  desenhos), journey (journey-fold = passagem que abre ao tocar no celular), contact…
    projects/     grid, drawer (<dialog>), capas procedurais
    contact/      configurador (WhatsApp + formulário), contato direto
    three/        orbe de metal líquido do banner: banner-orb (camadas), canvas, shaders GLSL, ErrorBoundary
    ui/           cursor, magnetic, preloader, reveal, copy-button…
  hooks/          use-device-capability (tiers), use-current-section (item aceso no menu), use-wide
                  (computador: ≥ 64rem), use-render-activity, use-liquid-distortion
  lib/            whatsapp (links wa.me), mailer (Resend), rate-limit, briefing*, case-store (case aberto no
                  drawer, pelos projetos ou pelos serviços), scroll, og, cn
  assets/         profile/banner.webp (banner do hero, já com o orbe parado: bitmap com hash,
                  pré-carregado), sun-back/sun-front.webp (céu e duna do trecho animado) e
                  banner.svg (fonte vetorial); fonts/ (.woff só para as imagens OG)
public/icons/tools.svg  sprite dos logos das ferramentas (Simple Icons, CC0; como incluir: no topo do arquivo)
public/profile/photo.webp  foto do perfil
scripts/banner/   gerador do banner.svg (build-banner.py) e rasterizador dos .webp, que assa o orbe
                  parado com os shaders do site (rasterize-banner.mjs)
scripts/qa.mjs    suíte de QA cross-device
```

Regra: **contatos, links, projetos, serviços, trajetória e ferramentas vivem em `src/data/*`** (nunca
duplicados em componentes). Microcopy de uma seção pode ficar no próprio componente (ex.: a bio
`Bio()` no hero).

Trajetória (`journey.ts`, seção 03): passagens por empresas **sem datas** — nem anos, nem períodos,
nem tempo de casa; só o que cada passagem somou (pedido do Rui, dez/2026, substitui a antiga regra
"sem histórico de empresas"). O QA reprova se aparecer ano ou data na seção. Por isso `resume`
segue `null`: o PDF do currículo lista as datas.

**Sem cidade** em nenhum lugar do site, nem nos dados do Google (pedido do Rui, dez/2026; o QA confere).

## UX (não regredir)

- **Menu sempre à vista**, sem botão de menu nem tela cheia: com até 3 itens, esconder só custa toques.
  Serviços · Projetos · Trajetória, na ordem da página; o contato é o botão "Pedir orçamento", ao lado
  (dez/2026, aprovado pelo Rui: antes havia "Contato" e faltava Serviços). No celular a "Trajetória", que
  vem logo depois dos projetos, dá lugar ao botão; em 320px o rótulo vira "Orçamento". Com a letra muito
  ampliada (< 19rem) o botão não cabe e vira o link "Orçamento": a barra nunca perde o caminho para o
  contato. Abaixo de 16rem de largura ou 17rem de altura (letra em 200%, zoom de 400%) ela deixa de ser fixa
  (`.site-header`): em várias linhas, cobria o cartão e tomava até um terço da tela. O item da seção em
  leitura acende (`useCurrentSection` + `section` em `siteConfig.nav`). O status "Disponível…" do header
  some enquanto o cartão está à vista.
- **Uma ação principal, um nome:** "Pedir orçamento" (header, próximo case, rodapé). Nos serviços, as
  duas ações ficam lado a lado ("WhatsApp" e "+ Orçamento"), do celular de 360px ao computador; nos
  projetos, ficam no pé do cartão, na mesma linha das do vizinho.
- **Serviços = lista, não cartões** (pedido do Rui, dez/2026: a seção estava igual à dos projetos). Cada
  linha é o nome + a frase do cliente (`quote`); o detalhe traz desenho, descrição, entregas com ✓, "Na
  prática" (até 2 projetos prontos que têm o serviço em `relatedServices`; abrem o case ali mesmo) e as
  duas ações. O 1º da lista é o serviço principal e já vem aberto. Até 1023px o detalhe abre embaixo da
  linha e abrir um **não fecha** o outro (nada acima do dedo muda de lugar); do computador para cima é um
  por vez, ao lado, e a seção não muda de altura. As seis linhas ficam sempre à vista: não esconder
  serviço em abas nem carrossel.
- **Sem quantidade de projetos à vista** (filtros e cartão "Próximo case") enquanto o portfólio é pequeno
  (pedido do Rui, dez/2026). A numeração 01, 02… de cada case só o identifica e pode ficar.
- **Âncoras:** `#orcamento` é o **formulário**, não a seção: quem toca cai direto nas opções, com o
  serviço já marcado e à vista (na seção, caía no título, com 0 de 6 opções na tela). `#contato` é a
  seção; `#contato-direto`, os contatos. Destino de âncora **nunca** dentro de `<Reveal>`: o
  deslocamento de 28px da entrada faz a rolagem parar antes, atrás do header.
- **Toda ida programada** passa por `scrollToTarget`/`prepareScroll` (`lib/scroll.ts`): no celular pula
  para perto e desliza só o fim (~1,2 s em vez de 2,4 s); com o Lenis, acerta a posição dele antes
  (clique logo depois de uma rolagem nativa, como o do leitor de tela, parava ~600px antes).
- **Formulário em 3 passos**, sem prazo nem investimento (pedido do Rui, dez/2026; vale para todos os
  textos do site). No celular, opções
  em linhas inteiras (`.choices`), WhatsApp em cima e o topo do cartão à vista a cada passo; serviço
  que só tem um objetivo possível já responde o passo 2 (`suggestedGoal`).
- **Borda = clicável.** Lista informativa não leva borda (ficava igual aos botões): stack em texto corrido
  (`list-inline`), entregas do serviço com ✓. Exceção: as tags da Trajetória (formato pedido pelo Rui).
- **Trajetória no celular (< 64rem):** à vista ficam cargo e lugar; o texto e as tags abrem ao tocar, com o
  mesmo sinal de + dos Serviços (`.fold-toggle`, `.fold-sign`), e só a 1ª passagem já vem aberta. Tudo
  aberto eram 3,5 telas; assim são ~2,4 (teto do QA: 2,6). No computador está tudo à vista, sem botão.
- **1ª tela:** "Sites, lojas online e sistemas sob medida" (`profile.offer`) cabe em todas: é o que diz ao
  cliente o que ele pode contratar. No celular, em 360×640 a bio já começa e em 390×844 o cartão cabe
  inteiro. No notebook o cartão cabe inteiro já descontadas a barra de tarefas, as abas e os favoritos
  (1366×600) e no Full HD com zoom de 150% (1280×560); com zoom de 125% numa tela de 1366 (1093×480), cabem
  os botões.

## Acessibilidade (obrigatório em qualquer aparelho)

- WCAG 2.2 AA: texto informativo ≥ 4,5:1 (por isso `subtle` é `#808080`); alvos ≥ 44×44.
- Reflow: zero rolagem horizontal de 320px a 1920px+; texto ampliado nunca pode ser cortado —
  `whitespace-nowrap` + `overflow-hidden` só com alternativa (quebra, 1 coluna, `overflow-wrap`).
- Fonte do aparelho ampliada (até 200%): uma palavra que vaza alarga a página inteira no celular e
  empurra o menu para fora da tela. Por isso o `overflow-wrap: break-word` global, o `min-width: 0` do
  `fieldset` e o teto em `vw` das margens (`--gutter`, `--pad`, `.pill`, `.btn` e os utilitários
  `p-fit-*`/`px-fit-*`, que valem o mesmo que `p-*`/`px-*` na fonte normal): cresce o texto, não o vão.
  Media/container queries em `rem` crescem junto com a fonte (a regra de telas baixas vale só
  deitado: um celular em pé com fonte grande também tem menos de 40rem de altura).
- Foco: âncoras internas movem o foco para o destino (`AnchorFocus` em `providers/`), o drawer
  prende o foco e fecha com Esc, `:focus-visible` sempre visível. O foco **nunca** pode
  cair no `<body>`: botão que some ou trava usa `aria-disabled` + guarda no handler (não `disabled`),
  o último passo do configurador (Seus dados) foca o Nome, o resultado do envio fica numa região `role="status"`
  sempre montada, o drawer abre focando o título e "Quero um projeto assim" foca o configurador.
- Movimento contínuo (faixa de ferramentas, pulsos, orbe do banner e da 404): **sem** tecla "Pausar
  animações" — removida a pedido do Rui (dez/2026); não recriar sem ele pedir. Só
  `prefers-reduced-motion` para tudo. Custo aceito: o critério WCAG 2.2.2 (Pausar, parar,
  ocultar · nível A) deixa de ser atendido.
- Links `target="_blank"`: `<NewTabHint />` (ou `NEW_TAB_SUFFIX` em `aria-label`). Nomes repetidos
  ("Visitar projeto") levam o nome do projeto em `sr-only`.
- Nome no hero (h1): texto real (o vidro é só recorte + filtro), palavras **sem** `whitespace-nowrap`
  (com espaçamento de texto do 1.4.12 quebram em vez de serem cortadas, e o banner cresce junto);
  o tamanho por `cqi` põe o nome em 2 linhas, "Rui / Barbosa" (largura útil do cartão ÷ 7,2), no
  cartão estreito; no largo (notebook para cima) a altura do banner limita a letra e ele cabe em 1
  linha, abaixo do orbe; nas telas baixas (deitado, `max-height: 40rem`), 1 linha (÷ 9,9). Sempre inteiro na
  1ª tela. Um halo escuro de ≥ 3px por fora das letras garante contraste ≥ 3:1 (texto grande) em
  100% da borda, de 320 a 1920px (medido também com o celular deitado; refaça a medição se mexer no
  filtro ou no banner).
  Títulos `text-display` longos usam `[overflow-wrap:anywhere]` (nunca `hyphens-auto`, que mudaria
  a quebra normal). Capas procedurais são decorativas (`aria-hidden`).
- Cartão do hero: `prefers-contrast: more` e `prefers-reduced-transparency: reduce` → nome branco
  sólido com sombra e banner (com o orbe) escurecido 50% pelo próprio h1; foto com alt "Foto de Rui
  Barbosa". O orbe é decorativo (`aria-hidden`).
- `forced-colors`: o cursor customizado não monta (`DeviceCapability.forcedColors`), botões e
  ícones das redes ganham borda explícita, filtro ligado ganha contorno `Highlight`; o cartão do
  hero fica sem banner, sem orbe e sem vidro (nome em `CanvasText`), foto e pílulas com borda do
  sistema.
- `prefers-contrast: more` sobe `muted`/`subtle`/linhas; `prefers-reduced-motion` zera animações,
  Lenis, cursor e o WebGL (fica o orbe parado que já está no banner).
- Tagline "Dev · AI Eng": "AI Eng" com `lang="en"` (3.1.2); o "·" é `aria-hidden`, com espaços de
  verdade em volta (sem eles o texto acessível vira "DevAI Eng").
- Variant `short:` (`max-height: 56rem`, notebooks baixos como 1366×768): segue declarada no
  `globals.css`, mas está sem uso desde que o HUD do hero saiu.

## Direção de arte (resumo — detalhes na skill)

- **Paleta estrita P&B.** `@theme` começa com `--color-*: initial`; só existem os tokens:
  `void #000` · `abyss #050505` · `surface #0a0a0a` · `surface-2 #111` · `fg #fff` ·
  `muted #a3a3a3` · `subtle #808080` (AA: 5,3:1 sobre preto) · `line rgba(255,255,255,.10)` ·
  `line-strong .28` · escala `metal-50…900`. Classes de cor do Tailwind fora disso não existem
  (de propósito). Não volte o `subtle` para tons mais escuros: abaixo de `#7a7a7a` reprova AA.
- **Exceção, só no cartão de perfil do hero** (pedido do Rui, dez/2026): banner colorido, com o orbe
  de metal líquido na mesma paleta, foto em cores, cantos arredondados do cartão e botões em pílula.
  O resto do site segue P&B estrito e reto.
- **Hero = cartão de perfil no formato do LinkedIn** (`hero.tsx`; pessoal: a venda é uma linha só), na largura
  toda do conteúdo. Banner com a paisagem da capa do LinkedIn do Rui (`src/assets/profile/banner.webp`,
  rasterizado do vetor `banner.svg`, gerado por script a partir de cristas medidas na referência —
  `scripts/banner/`) e, **no lugar do sol, o orbe de metal líquido** (pedido do Rui, dez/2026: a bola
  que ficava ao lado do cartão virou o sol — mesmo tamanho, atrás da duna, dentro do aro, nas cores da
  paisagem e em movimento; a bola grande só volta se ele pedir); nome (h1) em vidro por cima
  ("Liquid Glass" do iOS 26: recorte da mesma imagem + filtro `#glass-sm|md|lg`); foto redonda em cores
  sobre a borda; abaixo, tagline "Dev · AI Eng", o que ele faz (`profile.offer`, aprovado pelo Rui em
  dez/2026: a 1ª tela não dizia o que ele vende), "Informações de contato" (→
  `#contato-direto`), pílulas "Disponível para projetos" (→ `#orcamento`) e "Enviar mensagem"
  (WhatsApp; no celular, "Mensagem"), redes GitHub/LinkedIn/Instagram (`hero-social.tsx`) e bio curta
  (`Bio()`, texto do Rui).
  O layout interno segue a largura do **cartão** (container `profile`): banner 4:3 e tudo empilhado
  (< 19,5rem) · cargo e o que ele faz ao lado da foto, contato embaixo e ações
  na largura toda, para a bio começar na 1ª tela (≥ 19,5rem, celulares a partir de ~350px) · banner 2,4:1
  com tudo à direita da foto (≥ 32rem) · foto de
  10rem e banner com altura mínima de 17,5rem até chegar a 4:1 (≥ 42rem) · bio em coluna própria à
  direita (≥ 68rem) · telas baixas (deitado, até 40rem de altura: notebook com favoritos ou com zoom, celular deitado): banner
  entre 4:1 e 5:1 conforme a altura, nome numa linha, respiros menores e a foto subindo só um pouco
  (`--overlap: 0.1`) para o nome não encostar no orbe. No computador (≥ 64rem deitado) o hero ocupa a
  1ª tela menos a faixa de ferramentas, que fecha a dobra (se a faixa mudar de altura, ajuste os
  3,75rem do `.hero`). Detalhes na skill de arte; regras do vidro em
  "Armadilhas". Header **sem o nome**; menu com **no máximo 3 itens** (`siteConfig.nav`), sempre à
  vista. Atrás da barra, uma faixa preta que esmaece esconde o texto que passaria cortado no vão
  acima dela.
- **Margens laterais:** `--gutter` (`clamp(min(1.25rem, 6.25vw), 10vw - 2.5rem, 6.5rem)`: 20px no celular,
  ~100px nos notebooks de 1366–1440, teto de 104px) no `container-x` e no header (a barra passa 8px
  da borda do conteúdo e para em 78rem). Acima de 1440 o conteúdo para em 90rem e centraliza.
- **Faixa de ferramentas** (`marquee.tsx`): lista em `tools.ts`, logos num sprite estático
  (`public/icons/tools.svg`, monocromáticos via `currentColor`) referenciados por `<use>` — não
  inline, porque a faixa repete cada item 4×. Velocidade ≈ 75 px/s: ao mudar a lista, ajuste
  `--animate-marquee` (o QA exige 40–110 px/s e uma cópia cobrindo a tela).
- **Trajetória** (`journey.tsx`): 2 colunas (Experiência | Formação); cada empresa/instituição tem
  marca (monograma ou ícone), local à direita e papéis aninhados numa árvore (tronco e ramos por
  bordas em CSS, nós com ícone lucide), meta em mono, "o que somou" e tags. O vínculo de hoje leva
  "● Atual" escrito (não só o ponto). Com a letra do aparelho ampliada a árvore não cresce (tetos em vw) e
  some abaixo de 16rem: antes partia as palavras no meio. Formação é mais curta: no computador acompanha a rolagem
  (`.journey-follow`), só quando a coluna cabe inteira na tela.
- **Tipografia:** Syne 700/800 (display), Inter (texto), Geist Mono (labels `label-mono`,
  tracking .18em, caixa alta) — via `next/font/google` (auto-hospedadas no build). Os `.woff`
  em `src/assets/fonts` servem só às imagens OG (Satori não aceita woff2).
- **Proibido** (fora a exceção do cartão do hero): neon, gradientes coloridos, glassmorphism pesado,
  emojis, sombras coloridas, layout de template (hero centralizado genérico + 3 cards iguais),
  ícones de marca coloridos.
- Easing padrão `--ease-out-expo`; animar só `transform`/`opacity`/`scale`/`translate`.

## WebGL — orbe do banner e orçamento de performance

- **O orbe parado já está no `banner.webp`**, no lugar do sol: é a 1ª pintura (LCP) e a versão sem
  WebGL. Com WebGL, `BannerOrb` monta por cima do mesmo trecho: `sun-back.webp` (céu, 1ª duna, aro) →
  canvas → `sun-front.webp` (duna da frente com a sombra dela, transparente). Só aparece com as 3
  partes prontas, partindo do mesmo quadro (`orbScene.startTime`): a troca não dá salto. **Nunca tela
  preta nem buraco**: sem suporte, erro, imagem que falha, contexto perdido ou aparelho lento, a camada
  sai e fica o banner (`data-render="fallback"`, motivo em `data-failure`). Contexto perdido (o celular o
  descarta ao trocar de app) volta sozinho com a aba à vista; na 3ª queda seguida, desiste.
- **Mexeu no orbe?** Rode `node --no-warnings scripts/banner/rasterize-banner.mjs`: ele importa
  `shaders.ts` (por isso esse arquivo não importa nada), assa os 3 WebP e imprime a diferença entre o
  orbe parado e a 1ª cena (~0,4 de 255; acima de 2, algo saiu do lugar). Números que andam juntos:
  `STAGE` nesse script, `.banner-orb` no `globals.css` e `orbScene.scale` (raio ÷ lado do trecho); o
  sol é `P['sun']` do `build-banner.py`.
- Posição: `.banner-scene` é um container e `--u` = 1 unidade do SVG, com a mesma conta do
  `background: cover` e o mesmo foco (`--banner-x`) do banner e do nome. Proporção do SVG: 4:1.
- Tier (`useDeviceCapability`, override `?tier=high|medium|low`): `low` (sem WebGL, reduced motion,
  save-data, ≤2 threads ou ≤1 GB) = **zero WebGL**. O navegador arredonda a memória (celular de 3 GB
  informa 2), então o corte não sobe: quem não der conta cai no `PerformanceMonitor`. `high` e `medium` usam a mesma cena: o trecho tem
  só ~75–175px, então detail 34, MSAA e DPR 1–2 cabem nos dois. O tier também liga o Lenis.
- `PerformanceMonitor` baixa o DPR em tempo real e, abaixo de ~20 fps no DPR mínimo por 3 avaliações
  (~13 s no total), volta ao orbe parado; entre 20 e 40 fps a animação continua. Não use os
  `flipflops` nem o `onChange` do drei 10.7 (motivo no comentário do canvas). `frameloop="never"` fora
  do viewport ou com aba oculta; sem tamanho (forced-colors) nem baixa o three.
- Icosfera: `detail + 1` não pode ser múltiplo de 3 (um vértice cai na diagonal do simplex e vira um
  ponto preto). Sem pós-processamento, sem sombras, `dispose()` de geometria/material no unmount.
- O orbe CSS `.metal-orb` agora é só o da 404.
- Referência medida: chunk lazy do three ≈ 238 KB gz; JS inicial ≈ 299 KB gz. Não crescer sem motivo.

## Cursor "Target Lock" (`src/components/ui/custom-cursor.tsx`)

- Só monta com `(pointer: fine)`, sem `pointer: coarse` e sem reduced motion. Em touch: nada.
- Raiz `popover="manual"` na **top layer** (fica acima de `<dialog>` modal; um MutationObserver
  re-eleva o popover quando um dialog abre). `mix-blend-mode: difference`.
- Física: 4 cantos com molas próprias (Euler semi-implícito, subpassos fixos de 1/120 s →
  idêntico em qualquer FPS); o rAF dorme quando tudo assenta.
- API por atributos:
  - `data-cursor="TEXTO"` → etiqueta exibida na trava (ex.: `ORÇAMENTO`, `VER CASE`); sem espaço acima
    do alvo (menu fixo), ela desce.
  - `data-cursor-frame="<id>"` → a mira enquadra outro elemento (ex.: o card inteiro).
  - Alvos automáticos: `a[href]`, `button`, `[role=button]`, `label.chip`, `summary`, `[data-cursor]`.

## Armadilhas conhecidas (já custaram bugs)

- Otimizador de imagens da Vercel: com a cota esgotada, `/_next/image` responde **402** e a imagem some só em
  produção (aconteceu com a foto do perfil). Imagem pequena e já em WebP usa `unoptimized`: a foto e as capas de
  projeto (`project-cover.tsx`, geradas por `npm run covers`; passo a passo no README).
- Case "Banners para Lojas": nunca incluir a capa principal da LK (a dos MCs), que veio pronta (pedido do Rui).
- Fotos de projeto (capas e galerias) aparecem **em cores**, na lista e no case: exceção ao P&B, pedido do Rui.
  Não voltar com `grayscale`. As capas procedurais seguem em P&B.
- Case "Redesign de Loja": nunca identificar a loja (nome, logo, contato, cidade), nem em código ou commit (pedido do Rui).
- `cn()` (`src/lib/cn.ts`) **não faz merge** de classes Tailwind: `inline-flex` + `hidden` →
  vence a ordem do CSS. Em `<Magnetic>`, passar `className` substitui o default `inline-flex`
  (inclua a classe de display você mesmo).
- Itens de grid/flex com texto longo (e-mail, telefone) precisam de `min-w-0`. Medir overflow em 320px.
- `.btn` quebra o rótulo entre palavras sozinho e **nunca é espremido** (`flex-shrink: 0`): sem isso,
  o `overflow-wrap: anywhere` deixava a linha partir "VOLTAR" no meio. Por isso, fileira de botões
  precisa de `flex-wrap` (ou empilhar) para o que não couber descer.
- Syne 800 é muito mais larga que a 700 (razão largura/fonte de "RUI BARBOSA": 10.98 vs 7.40).
  No h1 do hero (caixa mista, tracking 0): "Barbosa" ≈ 6,8 e "Rui Barbosa" ≈ 9,7 → divisores
  7,2 (2 linhas) e 9,9 (1 linha, telas baixas). Mudou o tracking, meça de novo.
- Contorno de texto: não usar `-webkit-text-stroke` com Syne (mostra contornos internos dos glifos);
  usar o filtro SVG `feMorphology` (exemplo: o aro do vidro em `GlassFilters`, `hero.tsx`).
- `text-shadow` dentro de máscaras `overflow-hidden` é cortado.
- Nome em vidro: o h1 ocupa a mesma caixa do banner e recorta a mesma imagem (`--banner-img`,
  definido no cartão; mesmo `--banner-x` e `cover`), por isso fica alinhado ao fundo — mudou
  posição/tamanho do banner, mude no h1 e no `.banner-orb` também.
  **Nunca** `overflow: hidden` no `.profile-banner`: o banner cresce junto com o h1 (`aspect-ratio`)
  quando o nome quebra com espaçamento ampliado, e o `hidden` cortaria o nome.
- Vidro e desempenho: filtro SVG por `url()` roda na CPU no Safari/iPhone. A área do filtro é a
  caixa do h1 (sem folga), nada de `saturate`/`backdrop-filter`, e o banner é bitmap: um SVG com
  desfoques como fundo era re-rasterizado a cada pintura (filtro enxuto + WebP cortaram ~70% do tempo
  de pintura do cartão, medido no Chrome sem GPU; falta medir num iPhone). O orbe animado por trás do
  h1 não refaz o vidro a cada quadro (medido no Chrome: mesma taxa com e sem ele). Mudou o banner?
  `python3 scripts/banner/build-banner.py src/assets/profile/banner.svg` e
  `node --no-warnings scripts/banner/rasterize-banner.mjs`. Nunca ponha o `<svg>` dos filtros em `display: none`
  (o filtro deixa de existir): ele fica em `size-0`. O Safari ignora `prefers-reduced-transparency`
  (lá só `prefers-contrast: more` tira o vidro).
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
  → `http://localhost:3000`. Nunca hardcodar domínio. No ar em `ruibarbosadev.com.br` desde 27/12/2026
  (Registro.br + Cloudflare); passo a passo no README.
- `lang="pt-BR"`, metadata completa, OG/Twitter gerados (`lib/og.tsx`: nome + `profile.tagline`),
  robots, sitemap, manifest, 404 própria.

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
2. `npm run build && npx next start -p 3100` em background; `BASE_URL=http://localhost:3100 npm run qa`
   (porta ocupada: use outra nos dois; o QA recusa servidor de outra build).
   Mais rápido, em paralelo (~1 min): um processo com `QA_ONLY=desktop`, outro com `QA_ONLY=mobile` e
   outro com `QA_ONLY=narrow,screens,reduced,forced,contrast`.
3. Aprovação exige: console limpo (0 erros/avisos/hidratação), zero overflow horizontal (de 320 a
   1920px), cartão de perfil completo (vidro ativo, foto com alt, tagline com `lang="en"` no inglês, o que
   ele faz na 1ª tela de todos os tamanhos,
   pílulas, 3 redes, link de contato, banner WebP com 200 e preload), orbe em WebGL (desktop e mobile)
   no lugar do sol e em movimento, cartão na largura do conteúdo, nome inteiro no 1º viewport, dentro
   do banner e sem colidir com a foto nem com o orbe, notebook com o cartão inteiro na 1ª tela (até
   1366×600 e 1280×560), nome sólido no contraste e sem banner/orbe/vidro em `forced-colors`, header
   sem o nome, com menu (≤ 3) e botão à vista em todas as telas, com a fonte em 130% e 200% o menu
   completo sem cobrir o cartão, nada cortado e página sem alargar (inclusive no último passo e no case
   aberto), telefone, e-mail e botões sem quebrar, item da seção aceso, "Pedir orçamento" e o botão do
   serviço caindo nas opções do formulário, lista de serviços abrindo, trocando e levando ao case,
   mensagem sem prazo/investimento, trajetória sem datas e, no celular, curta (abre ao tocar),
   projetos sem quantidade à vista, sprite íntegro, touch targets ≥ 44×44, link `wa.me` correto, fallback da API,
   drawer/dialog/Esc, reduced motion → orbe parado do banner, sem canvas.
4. Revisar visualmente os PNGs em `qa-artifacts/` (gitignored). Encerrar o servidor.

## Git

- `backup/portfolio-v1` = v1 intacta (f51c772). Trabalho da v2 em `feat/scifi-monochrome-v2`.
- Commit/push só quando o Rui pedir. Nunca commitar `.env*` (só `.env.example`).

## Nota de ferramentas

Na criação da v2, os MCPs Context7, Sequential Thinking e Playwright não estavam disponíveis
na sessão. Substitutos usados: API REST do Context7 via `curl` (docs atuais das libs),
`playwright-core` + Chrome do sistema (`scripts/qa.mjs`) e planejamento interno.
Se os MCPs estiverem ativos, prefira-os.
