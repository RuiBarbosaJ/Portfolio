---
name: cross-device-webgl-qa
description: Protocolo de QA cross-device do portfólio Rui Barbosa (Next.js). Use depois de qualquer mudança de UI, layout, cursor, cartão de perfil do hero (banner, nome em vidro, foto), shader, conteúdo ou fluxo de contato, e antes de declarar algo pronto. Roda typecheck, lint e build, a suíte Playwright (desktop 1440, mobile 390, 320px, celular deitado, tablet, notebook, Full HD, reduced motion, contraste e forced-colors), orienta a revisão dos screenshots e o encerramento do servidor.
---

# QA cross-device

> O orbe de metal líquido (WebGL) está no banner do cartão de perfil, no lugar do sol. A suíte o
> verifica com WebGL por software (SwiftShader) no Chrome headless.

## Pré-requisitos

- Google Chrome do sistema em `/usr/bin/google-chrome` (ou `CHROME_PATH=...`). Não é preciso
  baixar browsers do Playwright: a suíte usa `playwright-core`.
- Porta livre. A **3000 pode estar ocupada por outro projeto do Rui**, então use a **3100**; se outra
  sessão já estiver nela, use outra e ajuste o `BASE_URL`. A suíte confere o `BUILD_ID` e recusa um
  servidor local que não seja o desta build (já aconteceu de testar a versão de outra pasta).
  Nunca encerre um `next-server` sem conferir o `cwd` dele (`ls -l /proc/<pid>/cwd`).

## Passo a passo

```bash
npm run check                                   # 1. typecheck + lint + build (0 erros, 0 avisos)
npx next start -p 3100                          # 2. em background (usa o build do passo 1)
BASE_URL=http://localhost:3100 npm run qa       # 3. suíte completa → ./qa-artifacts
```

As partes são independentes. Em paralelo a suíte inteira leva ~1 min (não passe de 3 processos: o
WebGL por software disputa CPU):

```bash
export BASE_URL=http://localhost:3100
QA_ONLY=desktop npm run qa & QA_ONLY=mobile npm run qa & QA_ONLY=narrow,screens,reduced,forced,contrast npm run qa & wait
```

4. Abra e **olhe** os PNGs de `qa-artifacts/`: `desktop-01-hero`, `desktop-01b-cursor-lock`,
   `mobile-01-hero`, `*-10-pedir-orcamento`, `narrow-01-hero`, `narrow-02-fonte-*` (letra em 130% e 200%),
   `*-00-fullpage-*`, `*-04-trajetoria`, `*-07-configurador-dados`, `*-09-case-drawer`, `*-11-404`,
   `forced-01-hero` e o hero da rodada de contraste. A suíte pega regressões funcionais; o olho pega as de composição. No
   hero, confira o que ela não mede: o vidro alinhado à paisagem do banner, a foto nítida e sem
   cortar o rosto, o nome sólido legível sobre o banner escurecido (contraste) e o orbe lendo como
   sol: centrado no aro, atrás da duna, sem emenda visível em volta e sem encostar no nome
   (`screens-*` mostra celular deitado, tablet, notebook e Full HD).
5. Encerre o servidor do passo 2 antes de reportar o resultado.

## O que a suíte (`scripts/qa.mjs`) verifica

| Contexto | Checks |
|---|---|
| Desktop 1440×900 | `lang=pt-BR`, Lenis ativo, cursor na top layer, trava num alvo do hero com a etiqueta do `data-cursor`, etiqueta inteira na tela no botão do menu, cursor visível sobre `<dialog>` modal |
| Mobile 390×844 touch | Lenis desligado, cursor **não** montado |
| Ambos | orbe em WebGL (`[data-render="webgl"]` com `<canvas>`; tier fixado na URL, detecção natural só registrada), centrado no sol do banner (posição lida do `banner.svg`, ±1,5px), inteiro dentro dele e em movimento (duas capturas diferentes); cartão na largura do conteúdo; cartão de perfil: h1 "Rui Barbosa" em vidro com o filtro ativo, foto carregada e com alt, tagline `Dev · AI Eng` com `lang="en"` em "AI Eng", "Sites, lojas online e sistemas sob medida", botões "Disponível para projetos" e "Enviar mensagem" (WhatsApp com `wa.me` correto), 3 redes (GitHub, LinkedIn, Instagram), link "Informações de contato" → `#contato-direto`; nome inteiro no 1º viewport (medido no próprio texto), dentro do banner e sem colidir com a foto; banner WebP (URL com hash, lida de `--banner-img`) responde 200 e tem `<link rel="preload">`; header sem o nome, com menu (≤ 3 itens, sempre com Serviços e Projetos) e "Pedir orçamento" à vista, numa linha e dentro da tela; item da seção em leitura aceso (`aria-current`); zero overflow horizontal (com lista dos elementos culpados), trajetória com ≥ 4 grupos e **sem datas** (ano ou dd/mm reprova), toda aberta no computador e, no celular, só com a 1ª passagem aberta, em até 2,6 telas e abrindo ao tocar, sprite das ferramentas íntegro (todo `<use>` aponta para um `<symbol>` existente), faixa cobrindo a tela a 40–110 px/s, lista de serviços (seis linhas com nome e frase, só o 1º aberto; tocar em outra abre o detalhe dela com o desenho, sem mover a linha; no celular os abertos continuam, no computador é um por vez e a seção não muda de altura; "Na prática" abre o case e devolve o foco), botão do serviço e "Pedir orçamento" caem no formulário (cartão logo abaixo do header, opções à vista, serviço marcado), chips respondem ao toque, link `https://wa.me/5599991722391?text=…` com o briefing (sem prazo/investimento), foco no Nome e overflow no último passo, `/api/contact` → 200 `EMAIL_NOT_CONFIGURED` + fallback com WhatsApp em destaque, drawer abre e fecha com Esc, filtro de projetos (sem quantidade à vista), touch targets ≥ 44×44, com serviços e trajetória abertos (com `::after` esticado vale a área que responde ao toque; links dentro de frase, como os da bio, são a exceção do WCAG 2.5.8), 404 com status 404, console limpo (0 erros, 0 avisos, 0 hidratação) |
| Estreito (`narrow`) | medido com os seis serviços e a trajetória abertos. 320×640: zero overflow na home e no último passo do configurador, objetivo já marcado pelo serviço ("Loja online"); fonte do aparelho em 200% (320, 360 e 390px) e em 130% (360px): página não alarga, menu completo (sempre com um caminho para o contato), sem cobrir o cartão e, se fixo, numa linha só e em até 25% da tela; cartão, títulos de seção, nomes dos serviços e trajetória sem palavra partida no meio; nenhum texto cortado na home, no último passo e no case aberto |
| Telas de apoio (`screens`, 11 tamanhos em `SCREENS`: celular 320×568, 360×640 e 844×390; tablet 768×1024, 1024×1366 e 1024×768; notebook 1366×650, 1366×600, 1093×480 e 1280×560; Full HD) | serviços e trajetória abertos, zero overflow, nome e "Sites, lojas online…" inteiros na 1ª tela, nome livre da foto e a ≥ 6px do orbe, orbe no lugar do sol, cartão na largura do conteúdo, menu e botão à vista, telefone, e-mail e botões sem quebrar (`layoutIssues`), e nada cortado com o espaçamento de texto ampliado (WCAG 1.4.12). O campo `fold` diz o que tem de caber na 1ª tela: `bio` (a bio começa), `actions` (os botões inteiros), `card` (o cartão inteiro) ou `strip` (a faixa de ferramentas fecha a dobra) |
| Reduced motion | orbe parado do banner (`data-render="fallback"`, duas capturas iguais) e nenhum `<canvas>`, preloader oculto, cartão visível sem esperar animação, console limpo |
| Contraste (`prefers-contrast: more`) | nome do hero em texto sólido (sem vidro) |
| Alto contraste (`forced-colors`) | cursor do sistema (mira não monta), cartão sem banner, sem orbe (nem WebGL) e sem vidro, ícones das redes com aro visível, serviço aberto marcado pela seta e desenho sobre o preto dele, console limpo |

A suíte termina com código 1 se qualquer check falhar. O relatório fica em `qa-artifacts/report.json`
(com `QA_ONLY`, em `report-<partes>.json`).

## Critérios de aprovação

- Suíte aprovada (sai com código 0) + revisão visual sem achados.
- Nenhum erro ou aviso no console, inclusive avisos de libs (ex.: a depreciação do `THREE.Clock`,
  que aparece se o three subir além do r182 antes de o R3F migrar).
- Primeira dobra legível em todos os viewports: nome inteiro, dentro do banner e sem colidir com
  a foto; sólido no modo contraste.

## Adicionar um check

Use o helper `check(scope, condição, mensagemOk, mensagemFalha)` dentro de `runViewport`
(ou de `runNarrow`/`runScreens`/`runReducedMotion`). Prove que o check novo reprova: injete o defeito
com um `<style>` e veja a falha. Para estados que dependem de animação, espere o
estado e não um tempo fixo (`page.waitForFunction`). Nos fluxos com âncora, use `formLanding` (ou o
mesmo princípio): com a máquina carregada, a rolagem suave demora até ~2 s para começar.

## Depuração — armadilhas do ambiente headless

- **Animação baseada em tempo real:** no headless o rAF pode rodar bem abaixo de 60 fps (com o
  canvas WebGL por software, `--use-angle=swiftshader`, fica em ~10–20 fps). Por isso toda
  animação precisa ser baseada em tempo real (as molas do cursor usam subpassos fixos de
  1/120 s). Lentidão no headless não é, por si só, bug.
- **Sempre com `--disable-gpu-rasterization`:** sem ela, a GPU simulada rasteriza o filtro de vidro
  do nome e a 1ª pintura leva ~10 s (foco e WebGL atrasam e a suíte reprova à toa).
- **Capturas acima de 8192px** de bitmap repetem o topo da página (limite de textura do SwiftShader):
  por isso `00-fullpage` sai em fatias.
- **Forçar tier:** `?tier=high|medium|low` decide o WebGL do orbe e o Lenis (os dois desligam no
  `low`). O headless precisa de `--use-angle=swiftshader --enable-unsafe-swiftshader`: sem WebGL o
  probe falha e o tier cai para `low` mesmo com `?tier=`.
- **Orbe:** `document.querySelector('[data-render]').dataset` mostra `render`
  (`webgl`/`loading`/`fallback`), `tier` e `failure` (`error`, `context-lost` ou `performance`). O
  HTML do servidor sai como `fallback`: para testar uma queda, espere `[data-failure]`
  (`context-lost` some ~0,6 s depois, quando a cena volta). Só layout?
  `?tier=low` é mais rápido (o orbe parado já está no banner).
- **Contraste do vidro (medição manual, refazer ao mexer no filtro ou no banner):** screenshot do
  hero em cada largura (320–1920 e celular deitado); em cada ponto da borda das letras, compare a
  luminância média da faixa de 1,5px por dentro (aro) com a da faixa de 1–3px por fora, numa janela
  de 4px, sem a área da foto. Meta: ≥ 3:1 (texto grande) em 100% dos pontos. Referência (dez/2026,
  11 telas de 320 a 1920px, com notebooks baixos e celular deitado): 100% em todas, mínimo de 3,78:1.
- **Vidro do nome:** `getComputedStyle(document.querySelector('#hero-title')).filter` mostra o
  `url(#glass-…)` ativo; no modo contraste e em `forced-colors`, `none`.
- **Top layer:** `document.querySelector('.cursor-root').matches(':popover-open')`.
- **Overflow:** a medição desliga o `overflow-x` de `html/body` e lista os elementos que vazam.
  Causas comuns: falta de `min-w-0` em item de grid/flex, fileira de botões sem `flex-wrap` (o `.btn`
  não encolhe), recuo em `rem` que cresce com a fonte (use `p-fit-*`/`px-fit-*`), `cn()` sem merge
  deixando `inline-flex` vencer `hidden`.
  No celular, compare com `documentElement.clientWidth`: o `innerWidth` cresce junto com a página
  alargada e esconde o defeito.
- **Fonte do aparelho ampliada:** emule com CDP `Page.setFontSizes` (32 = 200%); mudar o `font-size`
  do `<html>` não testa as media queries em `rem`. Página que não alarga não prova que nada foi
  cortado: um `overflow: hidden` no caminho esconde o corte. Quem mede isso é `cutText`.
- **429 no `/api/contact`:** 5 envios por IP a cada 10 min, em memória. Rodou a suíte muitas vezes?
  Reinicie o seu servidor.
- **Mouse fora da janela:** `mouseout` com `relatedTarget` nulo esconde o cursor (correto).
  Se ele "sumir" num teste, confira se o mouse não foi para coordenadas negativas.

## Teste manual recomendado (aparelhos reais)

iPhone (Safari) e Android intermediário (Chrome): rolagem, menu, configurador, WhatsApp
abrindo o app, "Pedir orçamento" parando no formulário, nome em vidro alinhado ao banner, orbe se
mexendo sem travar a rolagem · monitor 4K/ultrawide: composição do cartão de
perfil · zoom de 200% e navegação só por teclado (foco visível, Esc fecha o dialog) · ajustes
de contraste e de transparência reduzida do sistema: nome sólido sobre o banner escurecido ·
leitor de tela (VoiceOver no iPhone, TalkBack/NVDA): nome (h1) e foto anunciados, resultado do
envio e drawer · escala de fonte do sistema em 200% (Android/iOS): nada cortado.
