#!/usr/bin/env node
/**
 * QA visual + funcional: Desktop 1440×900, Mobile 390×844 (touch), estreito
 * 320×640 e reduced motion. Protocolo: .claude/skills/cross-device-webgl-qa.
 *
 * Uso:   npm run build && npx next start -p 3100   (em outro terminal)
 *        BASE_URL=http://localhost:3100 npm run qa (padrão: http://localhost:3000)
 *
 * Usa playwright-core + Google Chrome do sistema (sem download de browsers).
 * Gera screenshots e report.json em ./qa-artifacts (ignorado no git).
 * Sai com código 1 se houver erro de console/hidratação, overflow horizontal,
 * link de WhatsApp inválido ou falha de fluxo.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright-core";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = join(process.cwd(), "qa-artifacts");
const WA_PREFIX = "https://wa.me/5599991722391?text=";
const CHROME = process.env.CHROME_PATH ?? "/usr/bin/google-chrome";

const VIEWPORTS = [
  {
    name: "desktop",
    tier: "high",
    context: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  },
  {
    name: "mobile",
    tier: "medium",
    context: {
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
      userAgent:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
    },
  },
];

const report = { baseUrl: BASE_URL, startedAt: new Date().toISOString(), runs: [], failures: [] };
const fail = (scope, message) => {
  report.failures.push(`[${scope}] ${message}`);
  console.error(`  ✗ ${message}`);
};
const ok = (message) => console.log(`  ✓ ${message}`);
const check = (scope, condition, okMessage, failMessage) =>
  condition ? ok(okMessage) : fail(scope, failMessage);

/** Overflow real: desliga o overflow-x do html/body só durante a medição. */
async function horizontalOverflow(page) {
  return page.evaluate(() => {
    const html = document.documentElement;
    const body = document.body;
    const previous = [html.style.overflowX, body.style.overflowX];
    html.style.overflowX = "visible";
    body.style.overflowX = "visible";
    const overflow = Math.max(html.scrollWidth, body.scrollWidth) - window.innerWidth;
    const offenders = [];
    if (overflow > 1) {
      for (const el of document.querySelectorAll("body *")) {
        const rect = el.getBoundingClientRect();
        if (rect.right > window.innerWidth + 1 && rect.width > 0) {
          let clipped = false;
          for (let p = el.parentElement; p && p !== body; p = p.parentElement) {
            const style = getComputedStyle(p);
            if (/(hidden|clip)/.test(style.overflowX)) {
              clipped = true;
              break;
            }
          }
          if (!clipped) offenders.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)}`);
        }
      }
    }
    html.style.overflowX = previous[0];
    body.style.overflowX = previous[1];
    return { overflow, offenders: offenders.slice(0, 10) };
  });
}

async function smallTouchTargets(page) {
  return page.evaluate(() => {
    const items = [];
    const nodes = document.querySelectorAll("main a[href], main button, header a[href], header button, footer a[href], footer button, main label.chip");
    for (const el of nodes) {
      const rect = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      if (rect.width === 0 || rect.height === 0 || style.visibility === "hidden") continue;
      if (el.closest(".sr-only")) continue;
      if (rect.height < 43.5 || rect.width < 43.5) {
        items.push(`${el.tagName.toLowerCase()} "${(el.textContent ?? "").trim().slice(0, 32)}" ${Math.round(rect.width)}×${Math.round(rect.height)}`);
      }
    }
    return items;
  });
}

/** Rótulos de botões/teclas cortados (o efeito de rolagem do rótulo usa overflow:hidden). */
async function clippedLabels(page) {
  return page.evaluate(() =>
    [...document.querySelectorAll(".btn-label")]
      .filter((label) => {
        const rect = label.getBoundingClientRect();
        if (rect.width === 0) return false;
        return label.firstElementChild.getBoundingClientRect().width > rect.width + 0.5;
      })
      .map((label) => label.firstElementChild.textContent.trim()),
  );
}

async function cursorState(page) {
  return page.evaluate(() => {
    const root = document.querySelector(".cursor-root");
    if (!root) return null;
    return {
      open: root.matches(":popover-open"),
      mode: root.dataset.mode,
      size: root.dataset.size,
      tag: root.dataset.tag ?? null,
      hidden: root.dataset.hidden ?? null,
      label: root.querySelector("[data-el='tag']")?.textContent ?? "",
      dot: root.querySelector(".cursor-dot")?.style.transform ?? "",
    };
  });
}

async function shot(page, name, scope, options = {}) {
  const path = join(OUT, `${scope}-${name}.png`);
  await page.screenshot({ path, ...options });
  return path;
}

async function scrollToSection(page, selector) {
  await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 88;
    const lenis = document.documentElement.classList.contains("lenis");
    window.scrollTo({ top, behavior: "instant" });
    if (lenis) window.dispatchEvent(new Event("scroll"));
  }, selector);
  await page.waitForTimeout(1400);
}

async function runViewport(browser, viewport) {
  const scope = viewport.name;
  console.log(`\n▶ ${scope} (${viewport.context.viewport.width}×${viewport.context.viewport.height})`);
  const context = await browser.newContext({ ...viewport.context, reducedMotion: "no-preference" });
  const page = await context.newPage();
  const consoleIssues = [];
  page.on("console", (msg) => {
    if (msg.type() === "error" || msg.type() === "warning") consoleIssues.push(`${msg.type()}: ${msg.text()}`);
  });
  page.on("pageerror", (error) => consoleIssues.push(`pageerror: ${error.message}`));

  const run = { viewport: scope, screenshots: [], checks: {} };

  // 1) Detecção natural de tier (sem override)
  await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  run.checks.naturalRender = await page.evaluate(() => {
    const el = document.querySelector("[data-render]");
    return { render: el?.getAttribute("data-render"), tier: el?.getAttribute("data-tier") };
  });
  ok(`detecção natural → render=${run.checks.naturalRender.render} tier=${run.checks.naturalRender.tier}`);

  // 2) Tier forçado (WebGL por software no headless)
  await page.goto(`${BASE_URL}/?tier=${viewport.tier}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(3200);
  run.checks.forcedRender = await page.evaluate(() => {
    const el = document.querySelector("[data-render]");
    return {
      render: el?.getAttribute("data-render"),
      tier: el?.getAttribute("data-tier"),
      canvas: Boolean(document.querySelector("[data-render] canvas")),
      lenis: document.documentElement.classList.contains("lenis"),
      customCursor: document.documentElement.classList.contains("has-custom-cursor"),
      lang: document.documentElement.lang,
    };
  });
  const forced = run.checks.forcedRender;
  check(scope, forced.render === "webgl" && forced.canvas, `WebGL ativo (tier ${forced.tier})`, `WebGL não ativou: ${JSON.stringify(forced)}`);
  check(scope, forced.lang === "pt-BR", "html lang=pt-BR", `lang=${forced.lang}`);
  if (scope === "desktop") {
    check(scope, forced.lenis, "Lenis ativo (pointer fine)", "Lenis inativo no desktop");
    check(scope, forced.customCursor, "cursor magnético montado", "cursor magnético ausente no desktop");
  } else {
    check(scope, !forced.lenis, "Lenis desativado no touch (scroll nativo)", "Lenis ativo em touch");
    check(scope, !forced.customCursor, "cursor customizado NÃO montado no touch", "cursor montado em touch");
  }

  run.screenshots.push(await shot(page, "01-hero", scope));

  if (scope === "desktop") {
    await page.mouse.move(640, 300);
    await page.mouse.move(700, 330, { steps: 4 });
    await page.waitForTimeout(500);
    const idle = await cursorState(page);
    check(scope, idle?.open && idle.mode === "idle" && !idle.hidden, "cursor Target Lock visível na top layer", `cursor: ${JSON.stringify(idle)}`);
    await page.locator("#top a[href='#orcamento']").hover();
    await page.waitForTimeout(800);
    const lock = await cursorState(page);
    check(scope, lock?.mode === "lock" && lock.tag === "on" && lock.label === "ORÇAMENTO", "mira trava no CTA com etiqueta ORÇAMENTO", `lock: ${JSON.stringify(lock)}`);
    run.screenshots.push(await shot(page, "01b-cursor-lock", scope));
    await page.mouse.move(700, 330, { steps: 3 });
  }

  // Legibilidade: headline visível e acima do canvas
  run.checks.headline = await page.evaluate(() => {
    const h1 = document.querySelector("h1");
    if (!h1) return null;
    const rect = h1.getBoundingClientRect();
    return { top: Math.round(rect.top), bottom: Math.round(rect.bottom), inViewport: rect.bottom <= window.innerHeight && rect.top >= 0 };
  });
  check(scope, run.checks.headline?.inViewport, "headline inteira dentro do 1º viewport", `headline fora do viewport ${JSON.stringify(run.checks.headline)}`);

  const overflow = await horizontalOverflow(page);
  run.checks.overflow = overflow;
  check(scope, overflow.overflow <= 1, "zero overflow horizontal", `overflow horizontal ${overflow.overflow}px → ${overflow.offenders.join(", ")}`);
  const clipped = await clippedLabels(page);
  check(scope, clipped.length === 0, "nenhum rótulo de botão/tecla cortado", `rótulos cortados: ${clipped.join(" | ")}`);

  // 3) Seções
  for (const [selector, name] of [
    ["#servicos", "02-servicos"],
    ["#projetos", "03-projetos"],
    ["#processo", "04-processo"],
    ["#orcamento", "05-orcamento"],
    ["#rodape", "06-footer"],
  ]) {
    await scrollToSection(page, selector);
    run.screenshots.push(await shot(page, name, scope));
  }

  // Página inteira (referência)
  run.screenshots.push(await shot(page, "00-fullpage", scope, { fullPage: true }));

  // 4) Serviço → Configurador (sincronização)
  await scrollToSection(page, "#servicos");
  await page.locator("#servicos button", { hasText: "Selecionar no orçamento" }).first().click();
  await page.waitForTimeout(1600);
  const chipChecked = await page.locator('#orcamento input[name="servicos"]').first().isChecked();
  check(scope, chipChecked, "serviço sincronizado com o configurador", "serviço não marcado no configurador");

  // 5) Configurador → WhatsApp
  // Interação real: toca no chip (label), como o usuário faria.
  const chip = (name, index = 0) => page.locator(`#orcamento label:has(> input[name="${name}"])`).nth(index);
  const next = page.locator("#orcamento form button[type=submit]");
  await next.click();
  await chip("objetivo").click();
  await next.click();
  await chip("prazo", 1).click();
  await chip("investimento", 1).click();
  const choices = await page.evaluate(() =>
    ["prazo", "investimento"].map((n) => Boolean(document.querySelector(`#orcamento input[name="${n}"]:checked`))),
  );
  check(scope, choices.every(Boolean), "chips de prazo/investimento respondem ao toque", `chips não marcaram: ${choices}`);
  await next.click();
  await page.waitForTimeout(700);
  // O "Próximo" desmonta no último passo: o foco precisa seguir para o 1º campo (WCAG 2.4.3).
  const focusStep4 = await page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName);
  check(scope, focusStep4 === "briefing-nome", "foco vai para o Nome ao chegar no passo 4", `foco no passo 4: ${focusStep4}`);
  await page.fill("#briefing-nome", "Cliente Teste QA");
  await page.fill("#briefing-empresa", "@lojateste");
  await page.fill("#briefing-resumo", "Quero vender pelo celular com checkout no WhatsApp.");
  await page.waitForTimeout(300);
  const href = await page.locator('[data-testid="briefing-whatsapp"]').getAttribute("href");
  const decoded = href?.startsWith(WA_PREFIX) ? decodeURIComponent(href.slice(WA_PREFIX.length)) : null;
  run.checks.whatsapp = { href: href?.slice(0, 120), decoded };
  if (decoded && decoded.includes("Cliente Teste QA") && decoded.includes("Site / Landing page") && decoded.includes("@lojateste")) {
    ok("link wa.me/5599991722391?text=… gerado com o briefing completo");
  } else {
    fail(scope, `link do WhatsApp inválido: ${href}`);
  }
  run.screenshots.push(await shot(page, "07-configurador-passo4", scope));
  const overflowStep4 = await horizontalOverflow(page);
  check(scope, overflowStep4.overflow <= 1, "zero overflow no passo 4 do configurador", `overflow passo 4: ${overflowStep4.overflow}px → ${overflowStep4.offenders.join(", ")}`);

  // 6) Envio por formulário sem e-mail configurado → fallback WhatsApp (nunca 500)
  await page.fill("#briefing-contato", "cliente@teste.com");
  await page.waitForTimeout(2600);
  const [response] = await Promise.all([
    page.waitForResponse((res) => res.url().endsWith("/api/contact")),
    page.getByRole("button", { name: /Enviar por formulário/ }).click(),
  ]);
  const apiStatus = response.status();
  const apiBody = await response.json().catch(() => null);
  run.checks.contactApi = { status: apiStatus, body: apiBody };
  check(scope, apiStatus < 500, `/api/contact respondeu ${apiStatus} (${apiBody?.code})`, `/api/contact ${apiStatus}`);
  await page.waitForTimeout(600);
  const fallbackVisible = await page.getByText("ainda não está ativo").isVisible().catch(() => false);
  if (apiBody?.code === "EMAIL_NOT_CONFIGURED") {
    check(scope, fallbackVisible, "fallback claro + botão WhatsApp em destaque", "fallback do formulário não apareceu");
    const focusInResult = await page.evaluate(() => Boolean(document.activeElement?.closest('#orcamento [role="status"]')));
    check(scope, focusInResult, "foco vai para a caixa de resultado do envio", "foco não foi para o resultado do envio");
  }
  run.screenshots.push(await shot(page, "08-form-fallback", scope));

  // 7) Drawer de case
  await scrollToSection(page, "#projetos");
  await page.locator("#projetos h3 button").first().click();
  await page.waitForTimeout(900);
  const dialogOpen = await page.evaluate(() => document.querySelector("dialog.case-dialog")?.open ?? false);
  check(scope, dialogOpen, "drawer do case abre (dialog modal)", "drawer não abriu");
  const drawerFocus = await page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName);
  check(scope, drawerFocus === "case-titulo", "drawer abre com foco no título do case", `foco no drawer: ${drawerFocus}`);
  if (scope === "desktop") {
    await page.mouse.move(1000, 300, { steps: 4 });
    await page.waitForTimeout(400);
    const overDialog = await cursorState(page);
    check(scope, overDialog?.open && !overDialog.hidden && overDialog.dot.includes("1000px"), "cursor segue visível sobre o dialog modal", `cursor no dialog: ${JSON.stringify(overDialog)}`);
  }
  run.screenshots.push(await shot(page, "09-case-drawer", scope));
  await page.keyboard.press("Escape");
  await page.waitForTimeout(900);
  const dialogClosed = await page.evaluate(() => !(document.querySelector("dialog.case-dialog")?.open ?? false));
  check(scope, dialogClosed, "drawer fecha com Esc", "drawer não fechou com Esc");

  // 8) Filtros
  await page.getByRole("button", { name: /Design & IA/ }).click();
  await page.waitForTimeout(900);
  const visibleCards = await page.locator("#projetos h3 button").count();
  check(scope, visibleCards === 1, "filtro Design & IA → 1 projeto", `filtro retornou ${visibleCards}`);
  await page.getByRole("button", { name: /Todos/ }).click();
  await page.waitForTimeout(700);

  // 8b) Teclado: Enter numa âncora interna leva o foco à seção (AnchorFocus)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(600);
  await page.focus("#top .deck-key-primary");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(1500);
  const focusedId = await page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName);
  check(scope, focusedId === "orcamento", "Enter em âncora leva o foco à seção de destino", `foco ficou em ${focusedId}`);

  // 8c) "Pausar animações" (WCAG 2.2.2): congela os loops, persiste no reload e volta
  if (scope === "desktop") {
    const pauseKey = 'header button[aria-label="Pausar animações"]';
    await page.locator(pauseKey).click();
    await page.waitForTimeout(300);
    const pausedState = await page.evaluate((selector) => ({
      flag: document.documentElement.dataset.motion ?? "on",
      pressed: document.querySelector(selector)?.getAttribute("aria-pressed"),
      marquee: getComputedStyle(document.querySelector(".animate-marquee")).animationPlayState,
    }), pauseKey);
    await page.reload({ waitUntil: "networkidle" });
    await page.waitForTimeout(800);
    const persisted = await page.evaluate(() => document.documentElement.dataset.motion ?? "on");
    await page.locator(pauseKey).click();
    await page.waitForTimeout(300);
    const resumed = await page.evaluate(() => document.documentElement.dataset.motion ?? "on");
    run.checks.motionToggle = { ...pausedState, persisted, resumed };
    check(
      scope,
      pausedState.flag === "paused" && pausedState.pressed === "true" && pausedState.marquee === "paused" && persisted === "paused" && resumed === "on",
      "Pausar animações congela os loops, persiste no reload e volta",
      `pausa: ${JSON.stringify(run.checks.motionToggle)}`,
    );
  }

  // 9) Menu mobile
  if (scope === "mobile") {
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(500);
    await page.getByRole("button", { name: "Abrir menu" }).click();
    await page.waitForTimeout(900);
    const menu = await page.evaluate(() => {
      const el = document.getElementById("menu-mobile");
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      return { height: Math.round(rect.height), viewport: window.innerHeight, inert: document.getElementById("conteudo")?.hasAttribute("inert") };
    });
    run.checks.mobileMenu = menu;
    check(scope, menu && menu.height >= menu.viewport - 1, "menu fullscreen (100dvh)", `menu ${JSON.stringify(menu)}`);
    check(scope, menu?.inert, "conteúdo inerte com menu aberto", "main não ficou inert");
    const menuPause = await page.locator('#menu-mobile button[aria-pressed]', { hasText: "Pausar animações" }).count();
    check(scope, menuPause === 1, "menu mobile tem a tecla Pausar animações", `tecla de pausa no menu: ${menuPause}`);
    run.screenshots.push(await shot(page, "10-menu-mobile", scope));
    await page.keyboard.press("Escape");
    await page.waitForTimeout(500);
  }

  // 10) Touch targets
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  const small = await smallTouchTargets(page);
  run.checks.smallTouchTargets = small;
  check(scope, small.length === 0, "touch targets ≥ 44×44", `alvos < 44px: ${small.join(" | ")}`);

  // 11) 404
  const notFound = await page.goto(`${BASE_URL}/rota-inexistente-qa`, { waitUntil: "networkidle" });
  check(scope, notFound?.status() === 404, "404 com status correto", `404 status ${notFound?.status()}`);
  await page.waitForTimeout(500);
  run.screenshots.push(await shot(page, "11-404", scope));

  const ignorable = (line) => /Failed to load resource.*404/.test(line);
  run.console = consoleIssues.filter((line) => !ignorable(line));
  check(scope, run.console.length === 0, "console limpo (0 erros/avisos, 0 hidratação)", `console:\n    ${run.console.join("\n    ")}`);

  report.runs.push(run);
  await context.close();
}

async function runNarrow(browser) {
  console.log("\n▶ narrow (320×640)");
  const context = await browser.newContext({ viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const page = await context.newPage();
  await page.goto(`${BASE_URL}/?tier=low`, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  const home = await horizontalOverflow(page);
  check("narrow", home.overflow <= 1, "zero overflow em 320px", `overflow 320px: ${home.overflow}px → ${home.offenders.join(", ")}`);
  const clippedNarrow = await clippedLabels(page);
  check("narrow", clippedNarrow.length === 0, "nenhum rótulo cortado em 320px", `rótulos cortados: ${clippedNarrow.join(" | ")}`);
  await shot(page, "01-hero", "narrow");
  const next = page.locator("#orcamento form button[type=submit]");
  for (let i = 0; i < 3; i += 1) {
    await next.click();
    await page.waitForTimeout(450);
  }
  const step4 = await horizontalOverflow(page);
  check("narrow", step4.overflow <= 1, "zero overflow em 320px no passo 4", `overflow 320px passo 4: ${step4.overflow}px → ${step4.offenders.join(", ")}`);
  await shot(page, "07-configurador-passo4", "narrow");
  await context.close();
}

async function runReducedMotion(browser) {
  console.log("\n▶ reduced-motion (390×844)");
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce", isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const issues = [];
  page.on("console", (msg) => msg.type() === "error" && issues.push(msg.text()));
  page.on("pageerror", (error) => issues.push(error.message));
  await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  const state = await page.evaluate(() => ({
    render: document.querySelector("[data-render]")?.getAttribute("data-render"),
    preloaderHidden: getComputedStyle(document.querySelector(".preloader") ?? document.body).display === "none",
    canvas: Boolean(document.querySelector("canvas")),
  }));
  check("reduced", state.render === "fallback" && !state.canvas, "reduced motion → fallback CSS, zero WebGL", JSON.stringify(state));
  check("reduced", state.preloaderHidden, "preloader oculto em reduced motion", "preloader visível");
  await shot(page, "01-hero", "reduced");
  check("reduced", issues.length === 0, "console limpo", issues.join(" | "));
  await context.close();
}

async function runForcedColors(browser) {
  console.log("\n▶ forced-colors (1440×900)");
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, forcedColors: "active" });
  const page = await context.newPage();
  const issues = [];
  page.on("console", (msg) => ["error", "warning"].includes(msg.type()) && issues.push(msg.text()));
  page.on("pageerror", (error) => issues.push(error.message));
  await page.goto(`${BASE_URL}/?tier=high`, { waitUntil: "networkidle" });
  await page.waitForTimeout(2500);
  await page.mouse.move(700, 400, { steps: 3 });
  const state = await page.evaluate(() => ({
    cursor: Boolean(document.querySelector(".cursor-root")),
    hiddenNativeCursor: document.documentElement.classList.contains("has-custom-cursor"),
    deckBorder: getComputedStyle(document.querySelector(".deck-key")).borderTopStyle,
  }));
  check("forced", !state.cursor && !state.hiddenNativeCursor, "alto contraste → cursor do sistema (mira não monta)", JSON.stringify(state));
  check("forced", state.deckBorder === "solid", "teclas do painel com borda visível em alto contraste", JSON.stringify(state));
  await shot(page, "01-hero", "forced");
  check("forced", issues.length === 0, "console limpo", issues.join(" | "));
  await context.close();
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch({
    executablePath: CHROME,
    headless: process.env.HEADED ? false : true,
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
  });
  try {
    for (const viewport of VIEWPORTS) await runViewport(browser, viewport);
    await runNarrow(browser);
    await runReducedMotion(browser);
    await runForcedColors(browser);
  } finally {
    await browser.close();
  }
  report.finishedAt = new Date().toISOString();
  await writeFile(join(OUT, "report.json"), JSON.stringify(report, null, 2));
  console.log(`\n${report.failures.length === 0 ? "✓ QA aprovado" : `✗ ${report.failures.length} falha(s)`} — artefatos em ./qa-artifacts`);
  process.exit(report.failures.length === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
