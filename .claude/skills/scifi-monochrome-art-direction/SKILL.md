---
name: scifi-monochrome-art-direction
description: Direção de arte "Sci-Fi Clean" monocromática do portfólio Rui Barbosa. Use ao criar, revisar ou ajustar qualquer elemento visual — seções, componentes, tipografia, cores, animações, cursor, hero (cartão de perfil, banner, nome em vidro), capas de projeto, metal líquido/shader — para manter a paleta estrita preto e branco (e a exceção restrita ao cartão do hero), a composição autoral e o padrão Awwwards, e para evitar o visual de template.
---

# Sci-Fi Clean · Monocromático

Frase-guia: **instrumento de precisão, não pôster de ficção científica.**
Preto absoluto, linhas finas, rótulos em mono, tipografia enorme e um único ponto de destaque: o
banner do cartão de perfil do hero, com o nome em vidro e o orbe de metal líquido no lugar do sol —
o cartão é a única área em cores do site (pedido do Rui). Tudo o que não comunica, sai.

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
- **Exceção (pedido do Rui, dez/2026), restrita ao cartão de perfil do hero:** banner colorido
  (`src/assets/profile/banner.webp`, que o nome em vidro refrata) com o orbe de metal líquido na mesma
  paleta, foto em cores, cantos arredondados do cartão e botões em pílula. Fora do cartão, nada
  disso: o resto do site segue P&B estrito e reto.
- Botão primário = branco sólido com texto preto. É o único bloco "claro" da tela: use com
  parcimônia (1 CTA primário por dobra). No hero, é a pílula "Disponível para projetos".
- `text-subtle` é para labels e legendas curtas; parágrafo de leitura usa `text-muted`.
  Nunca escureça o `subtle` abaixo de `#7a7a7a` (reprova WCAG AA).

## 2. Tipografia

| Uso | Fonte | Regras |
|---|---|---|
| Display / headlines | Syne 800 | `text-display`, tracking `-0.04em`, `leading-[0.9]`, frases curtas |
| Títulos médios | Syne 700 | tracking `-0.03em` |
| Corpo | Inter | 16–18px, `text-muted`, `max-w` ~60ch, `text-pretty` |
| Rótulos / HUD / números | Geist Mono | `label-mono`: caixa alta, 10–12px, tracking `.18em` |

- Escala com `clamp()`/`min()` atrelada à largura **e** à altura (`svh`) nos títulos de dobra.
  O nome (h1) do hero mede pelo cartão (`cqi`, tracking 0): largura útil ÷ 7,2, em 2 linhas, "Rui /
  Barbosa"; no cartão ≥ 42rem a altura do banner também limita (2 linhas têm de caber), e no notebook
  ele passa a caber numa linha só, abaixo do orbe; nas telas baixas (deitado, `max-height: 40rem`),
  ÷ 9,9 (teto `6rem`) numa linha. Precisa caber inteiro no 1º viewport de 320px a 1920px+, e quebrar sem cortar
  com texto ampliado.
- Syne 800 é larga: meça a razão largura/fonte antes de dimensionar texto gigante (ex.: o
  "RUI BARBOSA" do rodapé usa `9cqi`; no hero, "Barbosa" tem razão ≈ 6,8 e "Rui Barbosa" ≈ 9,7).
- Contorno de letra: filtro SVG `feMorphology` (como o aro do nome em vidro, em `hero.tsx`),
  nunca `-webkit-text-stroke`.

## 3. Composição — autoral, não template

- **Hero = cartão de perfil no formato do LinkedIn** (pessoal: a venda é uma linha só — pedido do Rui, dez/2026;
  `hero.tsx`, estilos no bloco "Hero: cartão de perfil" do `globals.css`), na largura toda do conteúdo:
  - banner com a paisagem da capa do LinkedIn dele (pôr do sol + ondas em camadas), redesenhada
    em vetor (`src/assets/profile/banner.svg`, gerado por `scripts/banner/build-banner.py` a partir
    de cristas medidas na referência) e servida em WebP (`banner.webp`, `rasterize-banner.mjs`);
  - **orbe de metal líquido no lugar do sol** (ver seção 6): mesmo tamanho, atrás da duna, dentro do
    aro, nas cores da paisagem, em movimento;
  - nome (h1) em vidro sobre o banner (ver abaixo) e foto redonda em cores (`profile.photo`; sem
    foto, monograma) sobre a borda do banner, com aro da cor do cartão;
  - abaixo: `Dev · AI Eng` (`profile.tagline`), "Sites, lojas online e sistemas sob medida"
    (`profile.offer`, branco como o cargo e um corpo menor), local + link "Informações de contato"
    (→ `#contato-direto`), pílulas `.pill-solid` "Disponível para projetos" (→ `#orcamento`) e
    `.pill-outline` "Enviar mensagem" (WhatsApp; no celular, "Mensagem"), ícones redondos das redes e bio curta em 1ª
    pessoa, separada por hairline;
  - layout pela largura do **cartão** (container `profile`, não a tela): < 19,5rem = banner 4:3, nome na
    base do banner, foto embaixo à esquerda sobrepondo o banner e tudo empilhado · ≥ 19,5rem = cargo
    e o que ele faz ao lado da foto (o bloco fica da altura dela), local + contato numa linha ("Imperatriz,
    MA", sem o país) e ações na largura toda (a bio começa na 1ª tela) · ≥ 32rem = banner 2,4:1, tudo à
    direita da foto · ≥ 40rem = local completo · ≥ 42rem = foto de 10rem e banner
    com altura mínima de 17,5rem até chegar a 4:1 · ≥ 68rem = bio em coluna própria à direita · telas
    baixas (deitado, até 40rem de altura) = banner entre 4:1 e 5:1 conforme a altura (`42svh`), nome
    numa linha, respiros menores e foto subindo só um pouco (`--overlap: 0.1`), para o nome ficar a
    pelo menos 6px do orbe. Foto, recuos e tamanho do nome mudam juntos pelas variáveis de
    `.profile-banner, .profile-body`
    (`--photo`, `--overlap`, `--pad`, `--gap`, `--name-size`; um container não consulta a si mesmo,
    por isso não ficam no `.profile-card`);
  - no computador (≥ 64rem deitado) o hero ocupa a 1ª tela menos a faixa de ferramentas, que fecha a
    dobra; o cartão cabe inteiro na 1ª tela até em 1366×600 (notebook com favoritos) e 1280×560 (Full
    HD com zoom de 150%). Tablet em pé segue o fluxo normal.
- **Margens laterais** generosas em telas grandes (pedido do Rui): `--gutter` = 20px no celular,
  ~100px nos notebooks de 1366–1440, teto de 104px (`container-x` e header). Não volte para
  margens de ~48px no notebook.
- **Nome em vidro** ("Liquid Glass" do iOS 26; o pedido foi letras cristalinas/cromadas sobre o
  fundo): o h1 ocupa a mesma caixa do banner e recorta a mesma imagem (`background-clip: text`,
  `--banner-img`, mesmo `--banner-x` e `cover`), por isso fica alinhado ao fundo. O filtro
  `#glass-sm|md|lg` (`GlassFilters` em `hero.tsx`) faz: lente nas bordas (o alfa encolhido e
  suavizado vira relevo; a inclinação desloca o banner e o miolo continua fiel ao fundo), corpo só
  3% mais claro (sem `saturate`, sem véu), luz com gama nas bordas viradas para cima/esquerda, aro
  fino mais forte do lado da luz e halo escuro de ≥ 3px por fora (é ele que garante o contraste
  ≥ 3:1 sobre as faixas claras do banner; medido em 100% da borda). Raios em px de CSS,
  proporcionais ao corpo da letra; a escala vem da largura do cartão (`@container profile`:
  `#glass-sm` < 25rem, `#glass-md` ≥ 25rem, `#glass-lg` ≥ 40rem; telas baixas: sm, md ≥ 44rem,
  lg ≥ 55rem).
  Sem suporte a `background-clip: text`, fica o texto branco. Regras:
  - mudou posição/tamanho do banner → mude no h1 e no `.banner-orb` também;
  - nunca `overflow: hidden` no `.profile-banner`: o banner cresce junto com o h1
    (`aspect-ratio`) quando o nome quebra com espaçamento ampliado, e o `hidden` cortaria o nome;
  - `prefers-contrast: more` e `prefers-reduced-transparency: reduce` → nome branco sólido com
    sombra e banner (com o orbe) escurecido 50%; `forced-colors` → sem banner, sem orbe e sem vidro,
    nome em `CanvasText`;
  - peso: o filtro roda na CPU no Safari/iPhone. Área do filtro = caixa do h1 (sem folga), nada de
    `saturate`/`backdrop-filter`/`feTurbulence`, banner em bitmap (nunca o SVG com desfoques como
    fundo). Uma versão "assada" em imagem seria mais leve, mas troca texto real por imagem de texto
    (WCAG 1.4.5) e perde a quebra com espaçamento ampliado: só com aval do Rui.
- Grade de 12 colunas com assimetria proposital (ex.: texto em 5 colunas, CTAs em 7).
- Hairlines (`border-line`) e `bg-grid` sutil substituem caixas e sombras.
- **Borda = clicável.** Informação não leva borda (ficava igual aos botões secundários): stack em texto
  corrido, `list-inline` ("A · B · C"); entregas do serviço com ✓. Exceção: as tags da Trajetória.
- **Serviços = lista tipográfica + planta técnica** (`service-index.tsx`, `service-drawing.tsx`), o oposto
  dos cartões de projeto: nome em Syne 700, a frase do cliente entre aspas embaixo e uma linha fina entre
  um e outro; sem numeração, sem ícone de serviço e sem texto em mono. Três tamanhos de letra no máximo
  (nome, 17px, 15px). No computador a linha vertical entre lista e detalhe abre no serviço ativo e a seta
  passa por ali. Um botão branco por detalhe aberto (WhatsApp).
- **Desenhos dos serviços:** SVG de 640 × 320 em traço de 1px (`non-scaling-stroke`), só tokens, com uma peça
  em cromado, mostrando o que o cliente recebe (pedido que vira estoque, planilha que vira painel). No
  celular vão de borda a borda, direto no preto. Parados já estão completos; a cena roda **uma vez**, em
  menos de 5 s, quando o desenho entra na tela (`data-play`). Nada em loop.
- **Ações:** uma principal com um nome só, "Pedir orçamento"; o rótulo diz o que acontece. Duas ações
  do mesmo item ficam lado a lado ("WhatsApp" e "+ Orçamento"; "Ver case" e "Visitar projeto") e, em
  cartões vizinhos, na mesma linha (no pé do cartão). O rótulo quebra entre palavras, nunca no meio.
- **Menu sempre à vista** (Serviços · Projetos · Trajetória; o contato é o botão ao lado; sem botão de menu
  nem tela cheia; no celular a Trajetória sai para o botão caber): `.nav-link` com linha sob o item da
  seção em leitura. No celular a barra é sólida; do tablet para cima, translúcida com desfoque leve.
  Só com a letra muito ampliada (ou zoom alto) ela deixa de ser fixa e rola com a página.
- **Opções de formulário:** no celular, linhas de largura inteira coladas (`.choices`); a partir de
  40rem, chips lado a lado.
- Numeração e rótulos mono ("01 — Serviços") dão ritmo editorial.
- **Redes = teclas redondas** (`.social-key`, `hero-social.tsx`): GitHub, LinkedIn e Instagram (o
  WhatsApp é o botão "Enviar mensagem"); círculo de 44px, borda `line`, fundo `surface-2`, ícone
  `metal-200` que acende em branco no hover. Ícones sempre P&B.
- **Faixa de ferramentas**: logos monocromáticos (sprite `public/icons/tools.svg`, `currentColor`
  em `metal-200`) + nome em mono `text-muted`, separados por losangos. Nunca logo colorido.
- **Trajetória = árvore, não linha do tempo**: 2 colunas (Experiência | Formação); marca da
  empresa (monograma ou ícone) no topo do tronco, papéis como ramos com nó de ícone, meta em
  mono, "o que somou" em `text-muted` e tags com borda. Sem datas (pedido do Rui): o vínculo de hoje
  leva "● Atual" escrito. No celular e no tablet, texto e tags abrem ao tocar, com o mesmo + dos Serviços
  (`.fold-toggle` + `.fold-sign`: use os dois em qualquer lista que abra).
- **Estados ligados = tecla acesa**: toggles (`aria-pressed`) acendem em branco com texto
  preto, como os filtros de projetos (`projects-section.tsx`). Nunca sinalize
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

## 6. Metal líquido (WebGL) — orbe no lugar do sol

Pedido do Rui (dez/2026): a bola que ficava grande ao lado do cartão foi para o banner, no lugar do
sol — pequena, na mesma posição, com o mesmo movimento e a paleta da paisagem.

- **Lê como sol:** ~2/3 à mostra acima da duna (pela metade ela parecia um morro), centrado no aro, e
  a deformação nunca passa do aro (`orbScene.amplitude`).
- **Paleta:** só as cores do banner (azul-marinho, terra, terracota, coral, pêssego, creme), por
  `sunset()` em `shaders.ts`: o cromado é calculado em luminância e convertido. O azul entra só nos
  reflexos virados para baixo. Nada de HDRI, bloom ou pós-processamento.
- **Profundidade:** a duna da frente e a sombra dela passam por cima do orbe (`sun-front.webp`).
- **Movimento:** ondulação e giro contínuos; o metal "respira" na direção do ponteiro, sem pulos. Ao
  rolar a página, sobe um pouco por trás da duna.
- **Parado é o mesmo orbe:** sem WebGL (ou com reduced motion) fica o quadro que já está no
  `banner.webp`. Mudou shader, tamanho ou posição? Rode o rasterizador (`CLAUDE.md` → WebGL), senão a
  entrada da animação dá um salto.
- O orbe CSS (`.metal-orb`) é só o da 404 e segue P&B: esfera cromada, nunca um vazio ou um
  "carregando".

## 7. Capas de projeto

- Sem imagem: capa procedural P&B (motivo único por projeto).
- Com imagem: 16:10, **em cores**, na lista e dentro do case (exceção ao P&B, pedido do Rui; não usar `grayscale`).

## 8. Anti-padrões proibidos

Neon e brilhos coloridos · gradientes coloridos · glassmorphism pesado (blur forte + bordas
brilhantes) · emojis · sombras coloridas · ícones de marca coloridos · cantos
arredondados em cards e botões (o sistema é reto; círculo só em indicador funcional:
ponto de status, rádio, orbe — e, a pedido do Rui, a foto e os ícones das redes no hero) ·
stock photos · carrosséis automáticos · animações que bloqueiam a leitura · datas de emprego
(anos, períodos, tempo de casa) na trajetória.

**Exceção, só no cartão de perfil do hero** (pedido do Rui, dez/2026): banner colorido (com os
gradientes da paisagem e o orbe na mesma paleta), foto em cores, o nome em vidro que refrata o banner (sem desfoque de
fundo), cantos arredondados do cartão e botões em pílula. Nada disso vale para outra seção.

## 9. Checklist antes de entregar uma mudança visual

1. Só tokens da paleta? Nenhuma cor nova em CSS, SVG ou shader (fora o cartão do hero)?
2. Hierarquia: 1 título por dobra, no máximo 1 CTA primário por dobra (no hero, a pílula
   "Disponível para projetos"), corpo em `text-muted`?
3. 320px, 390px, 768px, 1024px, 1440px e 1920px sem overflow e sem texto cortado?
4. Contraste legível: nome em vidro conferido sobre o banner em todas as larguras e no modo
   contraste (texto sólido); texto sobre imagem com scrim ou `text-legible`?
5. Movimento só com transform/opacity e respeitando reduced motion?
6. Elementos interativos com alvo ≥ 44×44 e `data-cursor` quando fizer sentido? Nada informativo com
   borda de botão?
7. Mexeu no banner? O h1 e o orbe acompanham (mesma caixa, `--banner-x`, `cover`), o rasterizador
   rodou e o `.profile-banner` continua sem `overflow: hidden`?
8. Rodou a skill `cross-device-webgl-qa`?
