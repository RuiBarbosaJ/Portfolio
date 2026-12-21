---
name: cross-device-webgl-qa
description: Protocolo de QA cross-device do portfólio Rui Barbosa (Next.js + WebGL/R3F). Use depois de qualquer mudança de UI, layout, cursor, shader, conteúdo ou fluxo de contato, e antes de declarar algo pronto. Roda typecheck, lint e build, a suíte Playwright (desktop 1440, mobile 390, 320px e reduced motion), orienta a revisão dos screenshots e o encerramento do servidor.
---

# QA cross-device (WebGL)

## Pré-requisitos

- Google Chrome do sistema em `/usr/bin/google-chrome` (ou `CHROME_PATH=...`). Não é preciso
  baixar browsers do Playwright: a suíte usa `playwright-core`.
- Porta livre. A **3000 pode estar ocupada por outro projeto do Rui**, então use a **3100**.
  Nunca encerre um `next-server` sem conferir o `cwd` dele (`ls -l /proc/<pid>/cwd`).

## Passo a passo

```bash
npm run check                                   # 1. typecheck + lint + build (0 erros, 0 avisos)
npx next start -p 3100                          # 2. em background (usa o build do passo 1)
BASE_URL=http://localhost:3100 npm run qa       # 3. suíte completa → ./qa-artifacts
```

4. Abra e **olhe** os PNGs de `qa-artifacts/`: `desktop-01-hero`, `desktop-01b-cursor-lock`,
   `mobile-01-hero`, `mobile-10-menu-mobile`, `narrow-01-hero`, `*-07-configurador-passo4`,
   `*-09-case-drawer`, `*-11-404`. A suíte pega regressões funcionais; o olho pega as de composição.
5. Encerre o servidor do passo 2 antes de reportar o resultado.

## O que a suíte (`scripts/qa.mjs`) verifica

| Contexto | Checks |
|---|---|
| Desktop 1440×900 (`?tier=high`) | WebGL ativo, `lang=pt-BR`, Lenis ativo, cursor na top layer, trava no CTA com etiqueta, cursor visível sobre `<dialog>` modal |
| Mobile 390×844 touch (`?tier=medium`) | WebGL tier medium, Lenis desligado, cursor **não** montado, menu fullscreen 100dvh, conteúdo `inert` com menu aberto |
| Ambos | headline inteira no 1º viewport, zero overflow horizontal (com lista dos elementos culpados), serviço ↔ configurador sincronizados, chips respondem ao toque, link `https://wa.me/5599991722391?text=…` com o briefing, overflow no passo 4, `/api/contact` → 200 `EMAIL_NOT_CONFIGURED` + fallback com WhatsApp em destaque, drawer abre e fecha com Esc, filtro de projetos, touch targets ≥ 44×44, 404 com status 404, console limpo (0 erros, 0 avisos, 0 hidratação) |
| Estreito 320×640 | zero overflow na home e no passo 4 do configurador |
| Reduced motion | fallback CSS, zero WebGL, preloader oculto, console limpo |

A suíte termina com código 1 se qualquer check falhar. O relatório fica em `qa-artifacts/report.json`.

## Critérios de aprovação

- `✓ QA aprovado` + revisão visual sem achados.
- Nenhum erro ou aviso no console, inclusive avisos de libs (ex.: depreciação do three).
- Primeira dobra legível em todos os viewports, sem texto sobre metal sem scrim.

## Adicionar um check

Use o helper `check(scope, condição, mensagemOk, mensagemFalha)` dentro de `runViewport`
(ou de `runNarrow`/`runReducedMotion`). Para estados que dependem de animação, espere o
estado e não um tempo fixo (`page.waitForFunction`). Nos fluxos com âncora, espere o scroll
suave do Lenis assentar antes de mover o mouse.

## Depuração — armadilhas do ambiente headless

- **WebGL por software:** a suíte usa `--use-angle=swiftshader`. Com o canvas ativo, o rAF
  roda a ~5–10 fps. Por isso toda animação precisa ser baseada em tempo real (as molas do
  cursor usam subpassos fixos de 1/120 s). Lentidão no headless não é, por si só, bug.
- **Forçar tier:** `?tier=high|medium|low`. A detecção natural é só informativa no relatório.
- **Top layer:** `document.querySelector('.cursor-root').matches(':popover-open')`.
- **Overflow:** a medição desliga o `overflow-x` de `html/body` e lista os elementos que vazam.
  Causas comuns: falta de `min-w-0` em item de grid/flex, botão `nowrap` (use `.btn-wrap`),
  `cn()` sem merge deixando `inline-flex` vencer `hidden`.
- **Mouse fora da janela:** `mouseout` com `relatedTarget` nulo esconde o cursor (correto).
  Se ele "sumir" num teste, confira se o mouse não foi para coordenadas negativas.

## Teste manual recomendado (aparelhos reais)

iPhone (Safari) e Android intermediário (Chrome): rolagem, menu, configurador, WhatsApp
abrindo o app · notebook com GPU integrada: FPS do metal e a queda de DPR pelo
`PerformanceMonitor` · monitor 4K/ultrawide: composição do hero · zoom de 200% e navegação
só por teclado (foco visível, Esc fecha dialog/menu) · aba em segundo plano: o canvas pausa ·
leitor de tela (VoiceOver no iPhone, TalkBack/NVDA): anúncio do resultado do envio, menu mobile
e drawer · escala de fonte do sistema em 200% (Android/iOS): nada cortado · "Pausar animações"
congela faixa, pulsos e metal e continua pausado ao recarregar.
