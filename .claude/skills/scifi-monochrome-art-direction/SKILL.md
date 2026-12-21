---
name: scifi-monochrome-art-direction
description: Direção de arte "Sci-Fi Clean" monocromática do portfólio Rui Barbosa. Use ao criar, revisar ou ajustar qualquer elemento visual — seções, componentes, tipografia, cores, animações, cursor, hero, capas de projeto, metal líquido/shader — para manter a paleta estrita preto e branco, a composição autoral e o padrão Awwwards, e para evitar o visual de template.
---

# Sci-Fi Clean · Monocromático

Frase-guia: **instrumento de precisão, não pôster de ficção científica.**
Preto absoluto, linhas finas, rótulos em mono, tipografia enorme e um único efeito
"vivo": o metal líquido. Tudo o que não comunica, sai.

## 1. Cor — só tokens

| Papel | Token (Tailwind) | Valor |
|---|---|---|
| Fundo da página | `bg-void` | `#000` |
| Fundo de blocos / dialog | `bg-abyss` | `#050505` |
| Superfícies (cards) | `bg-surface` / `bg-surface-2` | `#0a0a0a` / `#111` |
| Texto principal | `text-fg` / `text-white` | `#fff` |
| Texto secundário (corpo) | `text-muted` | `#a3a3a3` (8,4:1 sobre preto) |
| Texto terciário | `text-subtle` | `#808080` (5,3:1 — AA; labels, legendas, HUD) |
| Linhas | `border-line` → hover `border-line-strong` | `rgba(255,255,255,.10)` → `.28` |
| Metal (gradientes neutros) | `metal-50 … metal-900` | escala de cinzas |

- `@theme` zera a paleta (`--color-*: initial`): `text-blue-500` e afins **não existem**. Não
  reintroduza cor por `style={{}}`, SVG `fill`, sombra ou shader.
- Botão primário = branco sólido com texto preto. É o único bloco "claro" da tela: use com
  parcimônia (1 CTA primário por dobra).
- `text-subtle` é para labels e legendas curtas; parágrafo de leitura usa `text-muted`.
  Nunca escureça o `subtle` abaixo de `#7a7a7a` (reprova WCAG AA).

## 2. Tipografia

| Uso | Fonte | Regras |
|---|---|---|
| Display / headlines | Syne 800 | `text-display`, tracking `-0.04em`, `leading-[0.9]`, frases curtas |
| Títulos médios | Syne 700 | tracking `-0.03em` |
| Corpo | Inter | 16–18px, `text-muted`, `max-w` ~60ch, `text-pretty` |
| Rótulos / HUD / números | Geist Mono | `label-mono`: caixa alta, 10–12px, tracking `.18em` |

- Escala com `clamp()`/`min()` atrelada à largura **e** à altura (`svh`) — a headline do hero
  precisa caber inteira no 1º viewport de 320px a 1920px+.
- Syne 800 é larga: meça a razão largura/fonte antes de dimensionar texto gigante (ex.: o
  "RUI BARBOSA" do rodapé usa `9cqi`).
- Contorno de letra: filtro SVG `feMorphology` (como os "ecos" do hero), nunca `-webkit-text-stroke`.

## 3. Composição — autoral, não template

- **Hero "visor"**: cantoneiras nas 4 bordas, HUD em mono (coordenadas, hora local BRT),
  headline em escada (linhas desalinhadas com recuos em `em`), rótulo vertical à esquerda
  no desktop, metal líquido deslocado para a direita (paisagem) ou para cima (retrato).
- Grade de 12 colunas com assimetria proposital (ex.: texto em 5 colunas, CTAs em 7).
- Hairlines (`border-line`) e `bg-grid` sutil substituem caixas e sombras.
- Numeração e rótulos mono ("01 — Serviços") dão ritmo editorial.
- **Ações = instrumento, não botões soltos**: no hero, as CTAs são um painel de teclas
  acoplado à base do visor (`hero-deck.tsx`): legenda útil em cima (nº de cases, telefone,
  "briefing em 4 passos"), ação embaixo, hairlines entre teclas e a tecla principal branca
  com a mira por dentro. Reaproveite essa linguagem antes de criar um grupo de botões novo.
- **Estados ligados = tecla acesa**: toggles (`aria-pressed`) acendem em branco com texto
  preto, como a tecla "Pausar animações" do header (`motion-toggle.tsx`). Nunca sinalize
  estado só por cor de borda; em `forced-colors` o estado ganha contorno `Highlight`.
- Evite: hero centralizado + subtítulo + 2 botões + 3 cards iguais; seções todas com o
  mesmo esqueleto; ícones decorativos sem função.

## 4. Movimento

- Easing padrão `--ease-out-expo` (`cubic-bezier(.16,1,.3,1)`); saídas `--ease-in-out-quart`.
- Durações: micro (hover/foco) 0,25–0,35 s · entradas 0,9–1,2 s · stagger ~0,07 s.
- Anime só `transform`, `translate`, `scale`, `opacity` (sem `top/left/width/filter` em loop).
- Preloader CSS ≤ 1,0 s, uma vez por sessão (`sessionStorage`).
- `prefers-reduced-motion`: tudo instantâneo, sem WebGL, sem cursor customizado, sem Lenis.

## 5. Cursor "Target Lock"

- Ocioso: retícula de 4 cantos + ponto + leitura `X0000 Y0000`.
- Em alvo: os cantos travam no retângulo do elemento, com etiqueta mono.
- Ao adicionar um elemento interativo relevante, dê uma etiqueta curta em caixa alta e em PT-BR:
  `data-cursor="ORÇAMENTO"`, `"VER CASE"`, `"WHATSAPP"`, `"COPIAR"` (≤ 12 caracteres).
- Para enquadrar o card inteiro a partir de um botão interno: `data-cursor-frame="<id do card>"`.
- Campos de texto ocultam a mira (o cursor de texto nativo aparece).

## 6. Metal líquido (WebGL)

- Monocromático por construção: ambiente procedural em cinzas, fresnel e especular brancos.
  Nada de HDRI colorido, bloom ou pós-processamento.
- Distorção de hover sutil (o metal "respira" na direção do ponteiro), sem pulos.
- Posição/escala por proporção de tela em `computeLayout()`; o texto acima do metal sempre
  tem scrim (gradiente preto) ou `text-legible`.
- Fallback CSS (`.metal-orb`) precisa parecer intencional: esfera cromada P&B, nunca um
  vazio ou um "carregando".

## 7. Capas de projeto

- Sem imagem: capa procedural P&B (motivo único por projeto).
- Com imagem: 16:10, exibida em `grayscale` — prints coloridos funcionam, mas confira o contraste.

## 8. Anti-padrões proibidos

Neon e brilhos coloridos · gradientes coloridos · glassmorphism pesado (blur forte + bordas
brilhantes) · emojis · sombras coloridas · ícones de marca coloridos · cantos
arredondados em cards e botões (o sistema é reto; círculo só em indicador funcional:
ponto de status, rádio, orbe) · stock photos · carrosséis automáticos ·
animações que bloqueiam a leitura · seção de experiências CLT / empresas.

## 9. Checklist antes de entregar uma mudança visual

1. Só tokens da paleta? Nenhuma cor nova em CSS, SVG ou shader?
2. Hierarquia: 1 headline, 1 CTA primário por dobra, corpo em `text-muted`?
3. 320px, 390px, 768px, 1024px, 1440px e 1920px sem overflow e sem texto cortado?
4. Contraste legível sobre o metal (scrim ou `text-legible`)?
5. Movimento só com transform/opacity e respeitando reduced motion?
6. Elementos interativos com alvo ≥ 44×44 e `data-cursor` quando fizer sentido?
7. Rodou a skill `cross-device-webgl-qa`?
