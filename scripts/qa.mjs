#!/usr/bin/env node
/**
 * QA visual + funcional, em partes independentes:
 *   desktop   1440×900, fluxo completo          mobile    390×844 com toque, fluxo completo
 *   narrow    320×640 e fonte do aparelho em 130–200%
 *   screens   celulares pequenos, celular deitado, tablet, notebook, Full HD
 *   reduced   prefers-reduced-motion            forced    forced-colors
 *   contrast  prefers-contrast: more
 * Inclui o orbe de metal líquido no lugar do sol do banner (WebGL por software no headless).
 * Protocolo: .claude/skills/cross-device-webgl-qa.
 *
 * Uso:   npm run build && npx next start -p 3100   (em outro terminal)
 *        BASE_URL=http://localhost:3100 npm run qa (padrão: http://localhost:3000)
 *        QA_ONLY=desktop npm run qa                (só essas partes, separadas por vírgula; dá
 *                                                  para rodar em paralelo, um processo por parte)
 *
 * Usa playwright-core + Google Chrome do sistema (sem download de browsers).
 * Gera screenshots e report.json (ou report-<partes>.json) em ./qa-artifacts (ignorado no git).
 * Sai com código 1 se houver erro de console/hidratação, overflow horizontal,
 * link de WhatsApp inválido ou falha de fluxo.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright-core";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = join(process.cwd(), "qa-artifacts");
const WA_PREFIX = "https://wa.me/5599991722391?text=";
const CHROME = process.env.CHROME_PATH ?? "/usr/bin/google-chrome";

/**
 * `tier` vai na URL (`?tier=`): fixa o tier do orbe de metal líquido (e o Lenis, que só liga com
 * tier ≠ low) e deixa o QA independente do hardware da máquina (com ≤ 2 threads a detecção
 * natural daria low, sem WebGL). A detecção natural só é registrada, sem aprovar/reprovar.
 */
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

/**
 * Telas de apoio, com o orbe parado (tier low): só layout. `fold` = o que precisa caber na 1ª tela
 * (o começo da bio no celular; o cartão inteiro nos notebooks, já sem a barra de tarefas, as abas e os
 * favoritos; os botões no notebook mais baixo; a faixa de ferramentas fechando a dobra no Full HD).
 */
const SCREENS = [
  { name: "celular pequeno", width: 320, height: 568, touch: true },
  { name: "Android comum", width: 360, height: 640, touch: true, fold: "bio" },
  { name: "celular deitado", width: 844, height: 390, touch: true },
  { name: "tablet pequeno em pé", width: 768, height: 1024, touch: true },
  { name: "tablet em pé", width: 1024, height: 1366, touch: true },
  { name: "tablet deitado", width: 1024, height: 768, touch: true },
  { name: "notebook", width: 1366, height: 650, fold: "card" },
  { name: "notebook com favoritos", width: 1366, height: 600, fold: "card" },
  { name: "notebook com zoom de 125%", width: 1093, height: 480, fold: "actions" },
  { name: "Full HD com zoom de 150%", width: 1280, height: 560, fold: "card" },
  { name: "Full HD", width: 1920, height: 1080, fold: "strip" },
];

/** Celulares com a fonte do aparelho ampliada: 130% é o "grande" comum; 200%, o limite do WCAG 1.4.4. */
const LARGE_FONT_SCREENS = [
  { width: 320, height: 640, font: 200 },
  { width: 360, height: 640, font: 200 },
  { width: 390, height: 844, font: 200 },
  { width: 360, height: 640, font: 130 },
];

/** Espaçamento de texto que o usuário pode impor (WCAG 1.4.12): nada pode ser cortado nem colidir. */
const TEXT_SPACING =
  "*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}";

/** Sol do banner em unidades do SVG: é o lugar do orbe (quem define é scripts/banner/build-banner.py). */
async function readSun() {
  const svg = await readFile(new URL("../src/assets/profile/banner.svg", import.meta.url), "utf8");
  const size = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  const disc = svg.match(/<g id="orbe"><circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/);
  if (!size || !disc) throw new Error("banner.svg sem viewBox ou sem o sol em #orbe");
  const [width, height, x, y, r] = [...size.slice(1), ...disc.slice(1)].map(Number);
  return { width, height, x, y, r };
}
const SUN = await readSun();

const report = { baseUrl: BASE_URL, startedAt: new Date().toISOString(), runs: [], failures: [] };
const fail = (scope, message) => {
  report.failures.push(`[${scope}] ${message}`);
  console.error(`  ✗ ${message}`);
};
const ok = (message) => console.log(`  ✓ ${message}`);
/** Roda `task` para cada item, até `size` ao mesmo tempo. */
const inBatches = async (items, size, task) => {
  const queue = [...items];
  const worker = async () => {
    while (queue.length > 0) await task(queue.shift());
  };
  await Promise.all(Array.from({ length: size }, worker));
};
const check = (scope, condition, okMessage, failMessage) =>
  condition ? ok(okMessage) : fail(scope, failMessage);

/**
 * Overflow real: desliga o overflow-x do html/body só durante a medição. Compara com a largura do
 * layout (clientWidth): na emulação de celular o innerWidth cresce junto com o conteúdo largo e a
 * conta daria sempre 0.
 */
async function horizontalOverflow(page) {
  return page.evaluate(() => {
    const html = document.documentElement;
    const body = document.body;
    const previous = [html.style.overflowX, body.style.overflowX];
    html.style.overflowX = "visible";
    body.style.overflowX = "visible";
    const width = html.clientWidth;
    const overflow = Math.max(html.scrollWidth, body.scrollWidth) - width;
    const offenders = [];
    if (overflow > 1) {
      for (const el of document.querySelectorAll("body *")) {
        const rect = el.getBoundingClientRect();
        if (rect.right > width + 1 && rect.width > 0) {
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
      // ::after esticado sobre o cartão ou a linha: o alvo é a área que responde ao toque, não o texto.
      const after = getComputedStyle(el, "::after");
      const stretched = after.content !== "none" && after.position === "absolute" && after.inset === "0px";
      const rect = (stretched ? el.offsetParent : el).getBoundingClientRect();
      const style = getComputedStyle(el);
      if (rect.width === 0 || rect.height === 0 || style.visibility === "hidden") continue;
      if (el.closest(".sr-only")) continue;
      // Exceção "inline" da WCAG 2.5.8/2.5.5: link no meio de uma frase segue a altura da linha.
      if (el.tagName === "A" && style.display === "inline" && el.closest("p")) continue;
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

/**
 * Texto cortado: passa da caixa de um pai com overflow escondido. Quem rola por dentro não corta, e
 * cópias decorativas (aria-hidden) ficam de fora.
 */
async function cutText(page, root = "body") {
  return page.evaluate((selector) => {
    const cut = new Set();
    const walker = document.createTreeWalker(document.querySelector(selector), NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const el = node.parentElement;
      if (!node.nodeValue.trim() || el.closest("[aria-hidden='true'], .sr-only, .skip-link, svg, script, style, noscript")) continue;
      if (getComputedStyle(el).visibility === "hidden") continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const lines = [...range.getClientRects()].filter((line) => line.width > 1 && line.height > 1);
      let scrollsX = false;
      let scrollsY = false;
      for (let box = el; box && box !== document.body; box = box.parentElement) {
        const style = getComputedStyle(box);
        scrollsX ||= /auto|scroll/.test(style.overflowX);
        scrollsY ||= /auto|scroll/.test(style.overflowY);
        const clipsX = !scrollsX && /hidden|clip/.test(style.overflowX);
        const clipsY = !scrollsY && /hidden|clip/.test(style.overflowY);
        if (!clipsX && !clipsY) continue;
        const edge = box.getBoundingClientRect();
        // na vertical, a caixa da linha tem ~18% de folga em cima e embaixo das letras
        const outside = (line) =>
          (clipsX && (line.left < edge.left - 1.5 || line.right > edge.right + 1.5)) ||
          (clipsY && (line.top + line.height * 0.18 < edge.top - 0.5 || line.bottom - line.height * 0.18 > edge.bottom + 0.5));
        if (lines.some(outside)) {
          cut.add(`"${node.nodeValue.trim().slice(0, 32)}"`);
          break;
        }
      }
    }
    return [...cut];
  }, root);
}

/** Palavras partidas no meio no cartão, nos títulos, nos serviços e na trajetória: não corta nada, mas fica feio. */
async function brokenWords(page) {
  return page.evaluate(() => {
    const broken = [];
    for (const title of document.querySelectorAll("#top .profile-body, main h2, #servicos h3, #trajetoria .journey-group")) {
      const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (node.parentElement.closest("[aria-hidden='true'], .sr-only")) continue;
        for (const word of node.nodeValue.matchAll(/[\p{L}\d]+/gu)) {
          const range = document.createRange();
          range.setStart(node, word.index);
          range.setEnd(node, word.index + word[0].length);
          if (new Set([...range.getClientRects()].map((line) => Math.round(line.top))).size > 1) broken.push(word[0]);
        }
      }
    }
    return broken;
  });
}

/**
 * Com a fonte normal, a partir de 360px: rótulo de botão, telefone, e-mail e @ numa linha só; as duas
 * ações de cada serviço lado a lado; as ações de projetos vizinhos na mesma altura.
 */
async function layoutIssues(page, root = "main") {
  return page.evaluate((selector) => {
    const issues = [];
    const lineCount = (el) => {
      const tops = new Set();
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.nodeValue.trim() || node.parentElement.closest("[aria-hidden='true'], .sr-only")) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const line of range.getClientRects()) if (line.width > 1) tops.add(Math.round(line.top));
      }
      return tops.size;
    };
    const scope = document.querySelector(selector);
    const contacts = [...scope.querySelectorAll("#contato-direto span")].filter(
      (el) => el.childElementCount === 0 && /@|\(\d\d\)/.test(el.textContent),
    );
    for (const el of [...scope.querySelectorAll(".btn"), ...contacts]) {
      if (lineCount(el) > 1) issues.push(`"${el.innerText.trim().split("\n")[0].slice(0, 28)}" quebrou em ${lineCount(el)} linhas`);
    }
    const top = (el) => Math.round(el.getBoundingClientRect().top);
    for (const card of scope.querySelectorAll("#servicos article")) {
      const name = document.getElementById(card.getAttribute("aria-labelledby")).textContent;
      if (new Set([...card.querySelectorAll(".btn")].map(top)).size > 1) issues.push(`ações empilhadas em "${name}"`);
    }
    const rows = Object.groupBy(scope.querySelectorAll("#projetos article"), top);
    for (const row of Object.values(rows)) {
      const tops = row.map((card) => top(card.lastElementChild));
      if (Math.max(...tops) - Math.min(...tops) > 1) issues.push(`ações dos projetos desalinhadas em ${Math.max(...tops) - Math.min(...tops)}px`);
    }
    return issues;
  }, root);
}

/**
 * Abre o que está fechado em Serviços e na Trajetória. No celular fica tudo aberto; no computador, só o
 * último serviço (é um por vez) e a trajetória, que lá nunca fecha.
 */
async function openLists(page) {
  const toggles = page.locator("#servicos h3 button, #trajetoria button[aria-expanded]");
  for (let i = 0; i < (await toggles.count()); i += 1) {
    if ((await toggles.nth(i).getAttribute("aria-expanded")) === "false") await toggles.nth(i).click();
  }
  await page.mouse.move(0, 0);
  await page.waitForTimeout(700); // entrada do detalhe
}

/**
 * Lista de serviços: seis linhas com nome e a frase do cliente; só o 1º começa aberto. Tocar em outra abre o
 * detalhe com o desenho, que faz a cena, e nada acima dela muda de lugar. No celular o que já estava aberto
 * continua; no computador é um por vez e a seção não muda de altura. "Na prática" abre o case ali mesmo e,
 * ao fechar, o foco volta para o nome tocado.
 */
async function serviceList(page) {
  const read = () =>
    page.evaluate(() => {
      const section = document.querySelector("#servicos");
      const byId = (id) => document.getElementById(id ?? "");
      return {
        wide: window.matchMedia("(min-width: 64rem)").matches,
        height: Math.round(section.getBoundingClientRect().height),
        rows: [...section.querySelectorAll(".service-row")].map((row) => {
          const toggle = row.querySelector("h3 button");
          const panel = byId(toggle.getAttribute("aria-controls"));
          return {
            name: toggle.textContent.trim(),
            quote: byId(toggle.getAttribute("aria-describedby"))?.textContent.trim() ?? "",
            open: toggle.getAttribute("aria-expanded") === "true",
            shown: panel.checkVisibility({ visibilityProperty: true }),
            drawn: Boolean(panel.querySelector(".drawing")),
            played: Boolean(panel.querySelector("[data-play]")),
            pageTop: Math.round(row.getBoundingClientRect().top + window.scrollY),
          };
        }),
      };
    });
  const issues = [];
  const expectOpen = (step, state, expected) => {
    const opened = state.rows.flatMap((row, index) => (row.open ? [index + 1] : []));
    if (opened.join() !== expected.join()) issues.push(`${step}: abertos [${opened}], esperado [${expected}]`);
    const wrong = state.rows.filter((row) => row.shown !== row.open || row.drawn !== row.open);
    if (wrong.length > 0) issues.push(`${step}: detalhe não acompanha o botão em ${wrong.map((row) => row.name).join(", ")}`);
  };

  const start = await read();
  if (start.rows.length !== 6 || start.rows.some((row) => !row.name || row.quote.length < 10)) issues.push("faltam linhas, nomes ou frases");
  expectOpen("no início", start, [1]);

  const second = page.locator("#servicos h3 button").nth(1);
  await second.click();
  await page.waitForTimeout(1500); // rolagem até o desenho + entrada
  const after = await read();
  expectOpen("ao tocar no 2º", after, start.wide ? [2] : [1, 2]);
  if (!after.rows[1].played) issues.push("o desenho aberto não fez a cena");
  if (after.rows[1].pageTop !== start.rows[1].pageTop) issues.push(`a linha tocada andou ${after.rows[1].pageTop - start.rows[1].pageTop}px`);
  if (start.wide && after.height !== start.height) issues.push(`a seção foi de ${start.height} para ${after.height}px`);

  const link = page.locator("#servicos article").nth(1).locator("button[aria-haspopup='dialog']").first();
  const project = await link.evaluate((el) => el.firstChild.textContent);
  await link.click();
  await page.waitForTimeout(900);
  const drawer = await page.evaluate(() => (document.querySelector("dialog.case-dialog")?.open ? document.querySelector("#case-titulo").textContent : null));
  if (drawer !== project) issues.push(`"${project}" abriu ${drawer ? `"${drawer}"` : "nada"}`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(900);
  if (!(await link.evaluate((el) => el === document.activeElement))) issues.push("o foco não voltou para o nome do projeto");

  // Volta ao começo: no celular o próprio botão fecha; no computador, tocar no 1º troca.
  await (start.wide ? page.locator("#servicos h3 button").first() : second).click();
  await page.waitForTimeout(700);
  expectOpen("ao voltar", await read(), [1]);
  return { rows: start.rows.map(({ name, quote }) => `${name}: ${quote}`), issues };
}

/**
 * Trajetória. Celular: à vista ficam cargo e lugar, só a 1ª passagem vem aberta, tocar em outra mostra o texto
 * dela sem mexer em nada acima, e a seção não passa de 2,6 telas (aberta, eram 3,5). Computador: tudo aberto,
 * sem botão.
 */
async function journeyFolds(page) {
  const read = () =>
    page.evaluate(() => {
      const section = document.querySelector("#trajetoria");
      return {
        wide: window.matchMedia("(min-width: 64rem)").matches,
        screens: Number((section.getBoundingClientRect().height / window.innerHeight).toFixed(1)),
        folds: [...section.querySelectorAll(".journey-head")].map((head) => {
          const toggle = head.querySelector("button");
          const detail = head.nextElementSibling;
          return {
            title: head.querySelector("p").textContent.trim(),
            button: Boolean(toggle),
            open: toggle?.getAttribute("aria-expanded") === "true",
            controls: !toggle || toggle.getAttribute("aria-controls") === detail.id,
            shown: detail.checkVisibility(),
            pageTop: Math.round(head.getBoundingClientRect().top + window.scrollY),
          };
        }),
      };
    });
  const start = await read();
  const issues = [];
  if (start.folds.length < 6) issues.push(`só ${start.folds.length} passagens com texto`);
  if (start.wide) {
    const hidden = start.folds.filter((fold) => fold.button || !fold.shown);
    if (hidden.length > 0) issues.push(`no computador, fechadas ou com botão: ${hidden.map((fold) => fold.title).join(", ")}`);
    return { screens: start.screens, issues };
  }

  const expectOpen = (step, state, expected) => {
    const opened = state.folds.flatMap((fold, index) => (fold.open ? [index + 1] : []));
    if (opened.join() !== expected.join()) issues.push(`${step}: abertas [${opened}], esperado [${expected}]`);
    const wrong = state.folds.filter((fold) => !fold.button || !fold.controls || fold.shown !== fold.open);
    if (wrong.length > 0) issues.push(`${step}: texto não acompanha o botão em ${wrong.map((fold) => fold.title).join(", ")}`);
  };
  expectOpen("no início", start, [1]);
  if (start.screens > 2.6) issues.push(`seção com ${start.screens} telas`);
  const third = page.locator("#trajetoria button[aria-expanded]").nth(2);
  await third.click();
  await page.waitForTimeout(1200); // rolagem até o texto + entrada
  const after = await read();
  expectOpen("ao tocar na 3ª", after, [1, 3]);
  if (after.folds[2].pageTop !== start.folds[2].pageTop) issues.push(`a linha tocada andou ${after.folds[2].pageTop - start.folds[2].pageTop}px`);
  await third.click();
  await page.waitForTimeout(400);
  expectOpen("ao tocar de novo", await read(), [1]);
  return { screens: start.screens, issues };
}

/** Avança o configurador até o último passo (o "Próximo" some nele), seja qual for a quantidade. */
async function goToLastStep(page) {
  const next = page.locator("#orcamento form button[type=submit]");
  for (let i = 0; i < 8 && (await next.count()) > 0; i += 1) {
    await next.click();
    await page.waitForTimeout(450);
  }
  await page.mouse.move(0, 0); // fora dos botões: no hover o rótulo rola
  await page.waitForTimeout(500);
}

/** Nome no hero: o h1 cobre o banner inteiro, então mede o TEXTO (Range), não a caixa do elemento. */
async function nameGeometry(page) {
  const geometry = await page.evaluate(() => {
    const h1 = document.querySelector("#top h1");
    const banner = document.querySelector("#top .profile-banner");
    if (!h1 || !banner) return null;
    const range = document.createRange();
    range.selectNodeContents(h1);
    const lines = [...range.getClientRects()].filter((rect) => rect.width > 0 && rect.height > 0);
    const bannerRect = banner.getBoundingClientRect();
    const photoRect = document.querySelector("#top .profile-photo")?.getBoundingClientRect() ?? null;
    const viewport = { left: 0, top: 0, right: document.documentElement.clientWidth, bottom: document.documentElement.clientHeight };
    const EPS = 1; // arredondamento de subpixel
    const inside = (rect, box) =>
      rect.left >= box.left - EPS && rect.top >= box.top - EPS && rect.right <= box.right + EPS && rect.bottom <= box.bottom + EPS;
    const overlaps = (a, b) =>
      Math.min(a.right, b.right) - Math.max(a.left, b.left) > EPS && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > EPS;
    const round = (rect) => rect && [rect.left, rect.top, rect.right, rect.bottom].map(Math.round);
    return {
      scrollY: Math.round(window.scrollY),
      text: lines.map(round),
      banner: round(bannerRect),
      photo: round(photoRect),
      inViewport: lines.length > 0 && lines.every((rect) => inside(rect, viewport)),
      inBanner: lines.length > 0 && lines.every((rect) => inside(rect, bannerRect)),
      clearOfPhoto: !photoRect || lines.every((rect) => !overlaps(rect, photoRect)),
    };
  });
  const issues = geometry
    ? [!geometry.inViewport && "fora do 1º viewport", !geometry.inBanner && "saindo do banner", !geometry.clearOfPhoto && "colidindo com a foto"].filter(Boolean)
    : ["h1 ou banner ausente"];
  return { geometry, issues };
}

/**
 * Orbe no lugar do sol: refaz a conta do `background: cover` do banner e compara o centro do
 * trecho animado (um quadrado centrado no sol, cortado embaixo) com o centro do sol.
 */
async function orbPlacement(page) {
  const placement = await page.evaluate((sun) => {
    const bannerEl = document.querySelector("#top .profile-banner");
    const orb = document.querySelector("#top .banner-orb")?.getBoundingClientRect();
    const cardEl = document.querySelector("#top .profile-card");
    if (!bannerEl || !orb || !cardEl) return null;
    const banner = bannerEl.getBoundingClientRect();
    const unit = Math.max(banner.width / sun.width, banner.height / sun.height);
    const focus = parseFloat(getComputedStyle(bannerEl).backgroundPositionX) / 100;
    const x = banner.left + (banner.width - sun.width * unit) * focus + sun.x * unit;
    const y = banner.top + (banner.height - sun.height * unit) / 2 + sun.y * unit;
    const r = sun.r * unit;
    const h1 = document.querySelector("#top h1");
    const range = document.createRange();
    range.selectNodeContents(h1);
    // Topo das minúsculas na Syne 800: 0,42 do corpo abaixo do topo da linha (medido nos pixels).
    const letterTop = 0.42 * parseFloat(getComputedStyle(h1).fontSize);
    const nameGaps = [...range.getClientRects()]
      .filter((line) => line.width > 0 && line.right > x - r && line.left < x + r)
      .map((line) => Math.round(line.top + letterTop - orb.bottom));
    const card = cardEl.getBoundingClientRect();
    const column = cardEl.parentElement.getBoundingClientRect();
    const padding = getComputedStyle(cardEl.parentElement);
    return {
      drift: Math.max(Math.abs(orb.left + orb.width / 2 - x), Math.abs(orb.top + orb.width / 2 - y)),
      sun: [x, y, r].map(Math.round),
      nameGap: nameGaps.length > 0 ? Math.min(...nameGaps) : null,
      wholeInBanner: orb.width >= 2 * r && x - r >= banner.left && x + r <= banner.right && y - r >= banner.top,
      cardFillsColumn:
        Math.abs(card.left - column.left - parseFloat(padding.paddingLeft)) <= 1 &&
        Math.abs(column.right - parseFloat(padding.paddingRight) - card.right) <= 1,
    };
  }, SUN);
  const issues = placement
    ? [
        placement.drift > 1.5 && `a ${placement.drift.toFixed(1)}px do sol`,
        !placement.wholeInBanner && "cortado pelo banner",
        placement.nameGap !== null && placement.nameGap < 6 && `a ${placement.nameGap}px das letras do nome`,
        !placement.cardFillsColumn && "cartão não ocupa a largura do conteúdo",
      ].filter(Boolean)
    : ["banner, orbe ou cartão ausente"];
  return { placement, issues };
}

/** O trecho do orbe muda entre duas capturas? (nada mais se mexe ali; pixels iguais = mesmo PNG) */
async function orbMoves(page) {
  const clip = await page.evaluate(() => {
    const { x, y, width, height } = document.querySelector("#top .banner-orb").getBoundingClientRect();
    return { x, y, width, height };
  });
  const before = await page.screenshot({ clip });
  await page.waitForTimeout(900);
  return !before.equals(await page.screenshot({ clip }));
}

/** Derruba o contexto WebGL do orbe e espera a cena voltar (já sem a transição de entrada). */
async function orbRecovery(page) {
  await page.evaluate(() => {
    const gl = document.querySelector("#top .banner-orb canvas")?.getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  });
  const reached = (selector, timeout) => page.waitForSelector(selector, { timeout, state: "attached" }).then(() => true, () => false);
  const fellBack = await reached('[data-failure="context-lost"]', 3_000);
  const returned = await reached('[data-render="webgl"] canvas', 20_000);
  await page.waitForTimeout(900);
  return { fellBack, returned };
}

/** Topo do site: menu e botão principal sempre à vista (sem botão de menu), numa linha, dentro da tela. */
async function headerState(page) {
  const state = await page.evaluate(() => {
    const bar = document.querySelector("header > div");
    const visible = [...bar.querySelectorAll("a")].filter((link) => link.getClientRects().length > 0);
    const rects = visible.map((link) => link.getBoundingClientRect());
    const width = document.documentElement.clientWidth;
    const fixed = getComputedStyle(bar.parentElement).position === "fixed";
    const barBottom = bar.getBoundingClientRect().bottom;
    const cardTop = document.querySelector(".profile-card").getBoundingClientRect().top;
    return {
      fixed,
      // parte da tela que a barra fixa ocupa o tempo todo (em %)
      share: fixed ? Math.round((barBottom / window.innerHeight) * 100) : 0,
      covers: window.scrollY < 1 ? Math.max(0, Math.round(barBottom - cardTop)) : 0,
      hasName: /rui barbosa/i.test(bar.textContent ?? ""),
      navItems: [...bar.querySelectorAll("nav li")].filter((item) => item.getClientRects().length > 0).length,
      links: visible.map((link) => link.innerText.split("\n")[0].trim()),
      // o botão ou, sem espaço para ele (letra muito ampliada), o link "Orçamento"
      cta: visible.some((link) => link.getAttribute("href") === "#orcamento"),
      inside: rects.every((rect) => rect.left >= -1 && rect.right <= width + 1),
      oneLine: rects.every((rect) => Math.abs(rect.top + rect.height / 2 - (rects[0].top + rects[0].height / 2)) < 4),
      apart: rects.every(
        (rect, index) => index === 0 || rect.left >= rects[index - 1].right - 0.5 || rect.top >= rects[index - 1].bottom - 0.5,
      ),
    };
  });
  const issues = [
    state.hasName && "nome no header",
    state.navItems > 3 && `${state.navItems} itens no menu`,
    // Serviços e Projetos em qualquer tela, sempre com o caminho para o orçamento
    !["Serviços", "Projetos"].every((label) => state.links.includes(label)) && `só ${state.links.join(", ") || "vazio"} à vista`,
    !state.cta && "sem o caminho para o orçamento",
    !state.inside && "item fora da tela",
    state.fixed && !state.oneLine && "fixa e quebrada em mais de uma linha",
    state.share > 25 && `barra fixa ocupa ${state.share}% da tela`,
    state.covers > 0 && `cobre ${state.covers}px do cartão`,
    !state.apart && "itens sobrepostos",
  ].filter(Boolean);
  return { state, issues };
}

/** Item aceso no menu (aria-current), pela seção em leitura. */
const currentNavItem = (page) =>
  page.evaluate(() => document.querySelector("header nav a[aria-current]")?.textContent?.trim() ?? null);

const landedOnForm = ({ titleGap }) => titleGap >= 0 && titleGap <= 96;

/**
 * O que o visitante vê ao chegar no formulário: o cartão logo abaixo do header (e não o título da
 * seção, que empurrava as opções para fora da tela) e as opções do passo 1 inteiras na tela.
 * Espera a chegada (3 leituras seguidas no lugar) por até 8 s: com a máquina carregada, a rolagem
 * suave chega a demorar 2 s para começar.
 */
async function formLanding(page) {
  let landing = null;
  let stable = 0;
  for (let i = 0; i < 64 && stable < 3; i += 1) {
    await page.waitForTimeout(125);
    landing = await readFormLanding(page);
    stable = landedOnForm(landing) ? stable + 1 : 0;
  }
  return landing;
}

function readFormLanding(page) {
  return page.evaluate(() => {
    const top = document.querySelector("header > div").getBoundingClientRect().bottom;
    const chips = [...document.querySelectorAll('#orcamento label:has(> input[name="servicos"])')];
    const inView = chips.filter((chip) => {
      const rect = chip.getBoundingClientRect();
      return rect.top >= top - 1 && rect.bottom <= window.innerHeight + 1;
    });
    return {
      inView: inView.length,
      total: chips.length,
      checked: chips.filter((chip) => chip.querySelector("input").checked).map((chip) => chip.textContent.trim()),
      checkedInView: inView.some((chip) => chip.querySelector("input").checked),
      // distância entre o header e o título do formulário (com o respiro do cartão: 40–70px)
      titleGap: Math.round(document.querySelector("#configurador-titulo").getBoundingClientRect().top - top),
    };
  });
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

/** Página inteira em fatias: acima de 8192px de bitmap o SwiftShader repete o topo na captura. */
async function fullPageShots(page, scope) {
  const { width, height, dpr } = await page.evaluate(() => ({
    width: window.innerWidth,
    height: document.documentElement.scrollHeight,
    dpr: window.devicePixelRatio,
  }));
  const slice = Math.floor(8000 / dpr);
  const paths = [];
  // Tudo à mostra: blocos que só entram ao rolar já revelados, e a barra fixa parada no topo.
  const style = await page.addStyleTag({
    content: "[data-reveal]{opacity:1!important;transform:none!important} body>header,.skip-link{position:absolute!important}",
  });
  for (let top = 0; top < height; top += slice) {
    const clip = { x: 0, y: top, width, height: Math.min(slice, height - top) };
    paths.push(await shot(page, `00-fullpage-${paths.length + 1}`, scope, { fullPage: true, clip }));
  }
  await style.evaluate((element) => element.remove());
  return paths;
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
  const startedAt = Date.now();
  const issue = (text) => consoleIssues.push(`[+${Math.round((Date.now() - startedAt) / 1000)} s em ${page.url().replace(BASE_URL, "")}] ${text}`);
  page.on("console", (msg) => {
    if (msg.type() === "error" || msg.type() === "warning") issue(`${msg.type()}: ${msg.text()}`);
  });
  page.on("pageerror", (error) => issue(`pageerror: ${error.message}`));

  const run = { viewport: scope, screenshots: [], checks: {} };

  // 1) Detecção natural do tier (sem override): só registra, depende do hardware
  await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  run.checks.naturalRender = await page.evaluate(() => {
    const el = document.querySelector("[data-render]");
    return { render: el?.getAttribute("data-render"), tier: el?.getAttribute("data-tier") };
  });
  ok(`detecção natural → render=${run.checks.naturalRender.render} tier=${run.checks.naturalRender.tier}`);

  // 2) Tier fixo na URL (ver VIEWPORTS): orbe em WebGL, idioma, Lenis e cursor
  await page.goto(`${BASE_URL}/?tier=${viewport.tier}`, { waitUntil: "networkidle" });
  // o three é carregado sob demanda e a cena só vira "webgl" depois do 1º quadro; com a máquina
  // carregada, o WebGL por software leva bem mais que num aparelho real (espera o estado, até 20 s)
  await page.waitForSelector('[data-render="webgl"] canvas', { timeout: 20_000 }).catch(() => {});
  await page.waitForTimeout(1500); // fim do preloader (~1 s) e da entrada do cartão (~1,8 s)
  run.checks.boot = await page.evaluate(() => {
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
  const boot = run.checks.boot;
  check(scope, boot.render === "webgl" && boot.canvas, `orbe de metal líquido em WebGL (tier ${boot.tier})`, `WebGL não ativou: ${JSON.stringify(boot)}`);
  check(scope, boot.lang === "pt-BR", "html lang=pt-BR", `lang=${boot.lang}`);
  if (scope === "desktop") {
    check(scope, boot.lenis, "Lenis ativo (pointer fine)", "Lenis inativo no desktop");
    check(scope, boot.customCursor, "cursor magnético montado", "cursor magnético ausente no desktop");
  } else {
    check(scope, !boot.lenis, "Lenis desativado no touch (scroll nativo)", "Lenis ativo em touch");
    check(scope, !boot.customCursor, "cursor customizado NÃO montado no touch", "cursor montado em touch");
  }

  run.screenshots.push(await shot(page, "01-hero", scope));

  // Orbe de metal líquido no lugar do sol do banner, no tamanho dele, e em movimento
  const orb = await orbPlacement(page);
  run.checks.orb = orb.placement;
  check(scope, orb.issues.length === 0, "orbe no lugar do sol e cartão na largura do conteúdo", `orbe ${orb.issues.join(", ")}: ${JSON.stringify(orb.placement)}`);
  check(scope, await orbMoves(page), "orbe em movimento no banner", "orbe parado: duas capturas iguais com o WebGL ativo");

  if (scope === "mobile") {
    // Troca de app no celular: o sistema descarta o contexto WebGL e a cena precisa voltar sozinha
    const recovery = await orbRecovery(page);
    run.checks.orbRecovery = recovery;
    check(scope, recovery.fellBack && recovery.returned && (await orbMoves(page)), "contexto WebGL perdido → orbe parado e, em seguida, de volta em movimento", `orbe não voltou: ${JSON.stringify(recovery)}`);
  }

  if (scope === "desktop") {
    await page.mouse.move(640, 300);
    await page.mouse.move(700, 330, { steps: 4 });
    await page.waitForTimeout(500);
    const idle = await cursorState(page);
    check(scope, idle?.open && idle.mode === "idle" && !idle.hidden, "cursor Target Lock visível na top layer", `cursor: ${JSON.stringify(idle)}`);
    await page.locator("#top a[data-cursor='GITHUB']").hover();
    await page.waitForTimeout(800);
    const lock = await cursorState(page);
    check(scope, lock?.mode === "lock" && lock.tag === "on" && lock.label === "GITHUB", "mira trava no ícone do GitHub com etiqueta", `lock: ${JSON.stringify(lock)}`);
    run.screenshots.push(await shot(page, "01b-cursor-lock", scope));
    // no menu fixo não há espaço acima do botão: a etiqueta tem de descer, inteira na tela
    await page.locator("header a[data-cursor='ORÇAMENTO']").hover();
    await page.waitForTimeout(800);
    const tagTop = await page.evaluate(() => Math.round(document.querySelector(".cursor-tag").getBoundingClientRect().top));
    const onCta = await cursorState(page);
    check(scope, onCta?.label === "ORÇAMENTO" && tagTop >= 0, "etiqueta da mira inteira na tela no botão do menu", `etiqueta "${onCta?.label}" a ${tagTop}px do topo`);
    await page.mouse.move(700, 330, { steps: 3 });
  }

  // 2) Hero = cartão de perfil: nome em vidro sobre o banner, foto, cargo, ações e 3 redes
  run.checks.profile = await page.evaluate(() => {
    const h1 = document.querySelector("#top h1");
    const style = h1 ? getComputedStyle(h1) : null;
    const filter = style?.filter ?? null;
    const filterId = filter?.match(/url\(["']?[^"')#]*#([^"')]+)/)?.[1] ?? null;
    const photo = document.querySelector("#top .profile-photo img");
    const solid = document.querySelector("#top a.pill.pill-solid");
    const outline = document.querySelector("#top a.pill.pill-outline");
    const contact = [...document.querySelectorAll("#top a")].find((a) => a.textContent.trim() === "Informações de contato");
    const contactHref = contact?.getAttribute("href") ?? null;
    return {
      name: h1?.textContent?.trim() ?? null,
      tagline: document.querySelector("#top .profile-info > p")?.textContent?.trim() ?? null,
      // "AI Eng" é inglês numa página pt-BR (WCAG 3.1.2)
      taglineEnglish: document.querySelector('#top .profile-info > p [lang="en"]')?.textContent ?? null,
      offer: document.querySelector("#top .profile-offer")?.textContent.trim() ?? null,
      photo: photo && { alt: photo.getAttribute("alt"), loaded: photo.complete && photo.naturalWidth > 0, src: photo.currentSrc },
      glass: {
        filter,
        filterId,
        // url(#id) apontando para um <filter> que não existe não é vidro
        filterDefined: document.getElementById(filterId ?? "")?.tagName.toLowerCase() === "filter",
        clip: style && (style.getPropertyValue("-webkit-background-clip") || style.getPropertyValue("background-clip")),
      },
      solid: solid && { href: solid.getAttribute("href"), text: solid.textContent.trim() },
      outline: outline && { href: outline.getAttribute("href"), target: outline.getAttribute("target") },
      contact: { href: contactHref, targetExists: Boolean(contactHref?.startsWith("#") && document.getElementById(contactHref.slice(1))) },
      social: [...document.querySelectorAll("#top a.social-key")].map((a) => a.dataset.cursor ?? null),
    };
  });
  const profile = run.checks.profile;
  check(
    scope,
    profile.name === "Rui Barbosa" &&
      profile.tagline === "Dev · AI Eng" &&
      profile.taglineEnglish === "AI Eng" &&
      profile.offer === "Sites, lojas online e sistemas sob medida" &&
      profile.photo?.loaded &&
      profile.photo.alt === "Foto de Rui Barbosa",
    'cartão de perfil: nome, "Dev · AI Eng" (lang="en" no inglês), o que ele faz e foto carregada',
    `cartão: ${JSON.stringify({ name: profile.name, tagline: profile.tagline, taglineEnglish: profile.taglineEnglish, offer: profile.offer, photo: profile.photo })}`,
  );
  // background-clip vem 1 valor por camada de fundo ("text" ou "text, text")
  const clipLayers = (profile.glass.clip ?? "").split(",").map((layer) => layer.trim());
  check(
    scope,
    profile.glass.filter?.includes("url(") && profile.glass.filterDefined && clipLayers.every((layer) => layer === "text"),
    `nome em vidro líquido (filtro #${profile.glass.filterId} + background-clip: text)`,
    `vidro do nome inativo: ${JSON.stringify(profile.glass)}`,
  );
  check(
    scope,
    profile.solid?.href === "#orcamento" &&
      profile.outline?.href?.startsWith(WA_PREFIX) &&
      profile.outline.target === "_blank" &&
      profile.contact.href === "#contato-direto" &&
      profile.contact.targetExists,
    "ações do cartão: orçamento → #orcamento, mensagem → wa.me (nova aba), contato → #contato-direto",
    `ações do cartão: ${JSON.stringify({ solid: profile.solid, outline: profile.outline, contact: profile.contact })}`,
  );
  check(
    scope,
    [...profile.social].sort().join(",") === "GITHUB,INSTAGRAM,LINKEDIN",
    "3 redes no cartão: GitHub, LinkedIn e Instagram (sem WhatsApp)",
    `redes do cartão: ${JSON.stringify(profile.social)}`,
  );

  // Banner do cartão: WebP com hash (cache imutável), pedido cedo por <link rel=preload>; o vidro
  // do nome recorta a mesma imagem (--banner-img no cartão)
  run.checks.bannerAsset = await page.evaluate(async () => {
    const card = document.querySelector("#top .profile-card");
    const raw = card ? getComputedStyle(card).getPropertyValue("--banner-img") : "";
    const path = raw.match(/url\(\s*["']?([^"')]+)["']?\s*\)/)?.[1] ?? null;
    if (!path) return { raw, status: 0 };
    const url = new URL(path, location.href).href;
    const preload = [...document.querySelectorAll('link[rel="preload"][as="image"]')].some(
      (link) => new URL(link.getAttribute("href") ?? "", location.href).href === url,
    );
    try {
      const response = await fetch(url);
      return {
        path,
        preload,
        status: response.status,
        type: response.headers.get("content-type"),
        cache: response.headers.get("cache-control"),
      };
    } catch (error) {
      return { path, preload, status: 0, error: String(error) };
    }
  });
  const bannerAsset = run.checks.bannerAsset;
  check(
    scope,
    bannerAsset.status === 200 && Boolean(bannerAsset.type?.startsWith("image/webp")) && bannerAsset.preload,
    "banner do cartão no ar (WebP, 200) e pré-carregado",
    `banner: ${JSON.stringify(bannerAsset)}`,
  );

  // Header: sem o nome, até 3 itens, tudo à vista; nada aceso no menu enquanto se lê o cartão
  const header = await headerState(page);
  run.checks.header = header.state;
  check(
    scope,
    header.issues.length === 0,
    `header sem o nome, com menu e botão à vista (${header.state.links.join(" | ")})`,
    `header: ${header.issues.join(", ")} — ${JSON.stringify(header.state)}`,
  );
  run.checks.navCurrent = { "#top": await currentNavItem(page) };

  // Nome inteiro na 1ª tela
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(300);
  const name = await nameGeometry(page);
  run.checks.nameGeometry = name.geometry;
  check(
    scope,
    name.issues.length === 0,
    "nome inteiro no 1º viewport, dentro do banner e livre da foto",
    `nome (texto do h1) ${name.issues.join(", ")} — retângulos [left, top, right, bottom]: ${JSON.stringify(name.geometry)}`,
  );

  const overflow = await horizontalOverflow(page);
  run.checks.overflow = overflow;
  check(scope, overflow.overflow <= 1, "zero overflow horizontal", `overflow horizontal ${overflow.overflow}px → ${overflow.offenders.join(", ")}`);
  const clipped = await clippedLabels(page);
  check(scope, clipped.length === 0, "nenhum rótulo de botão/tecla cortado", `rótulos cortados: ${clipped.join(" | ")}`);

  // 3) Seções
  for (const [selector, name] of [
    ["#servicos", "02-servicos"],
    ["#projetos", "03-projetos"],
    ["#trajetoria", "04-trajetoria"],
    ["#orcamento", "05-orcamento"],
    ["#rodape", "06-footer"],
  ]) {
    await scrollToSection(page, selector);
    run.checks.navCurrent[selector] = await currentNavItem(page);
    run.screenshots.push(await shot(page, name, scope));
  }
  const current = run.checks.navCurrent;
  check(
    scope,
    current["#top"] === null &&
      current["#servicos"] === "Serviços" &&
      current["#projetos"] === "Projetos" &&
      current["#trajetoria"] === "Trajetória" &&
      current["#orcamento"] === null,
    "menu acende o item da seção em leitura",
    `item aceso por seção: ${JSON.stringify(current)}`,
  );

  const city = await page.evaluate(() => /imperatriz/i.test(document.documentElement.textContent));
  check(scope, !city, "nenhuma cidade no site", "a cidade voltou a aparecer no texto ou nos dados estruturados");

  // Trajetória: pedido do Rui = nada de datas/tempo de casa, só o que cada passagem somou
  run.checks.journey = await page.evaluate(() => {
    const text = document.querySelector("#trajetoria")?.textContent ?? "";
    const dates = text.match(/\b(?:19|20)\d{2}\b|\b\d{1,2}[./]\d{2,4}\b/g) ?? [];
    return { groups: document.querySelectorAll("#trajetoria .journey-group").length, dates };
  });
  check(scope, run.checks.journey.groups >= 4 && run.checks.journey.dates.length === 0, "trajetória sem datas", `trajetória: ${JSON.stringify(run.checks.journey)}`);

  const folds = await journeyFolds(page);
  check(
    scope,
    folds.issues.length === 0,
    scope === "desktop" ? "trajetória toda aberta no computador" : `trajetória curta no celular (${folds.screens} telas), abre ao tocar`,
    `trajetória: ${folds.issues.join("; ")}`,
  );

  // Faixa de ferramentas: todo <use> aponta para um símbolo que existe no sprite
  run.checks.toolSprite = await page.evaluate(async () => {
    const refs = [...new Set([...document.querySelectorAll(".animate-marquee use")].map((use) => use.getAttribute("href")))];
    const file = refs[0]?.split("#")[0];
    if (!file) return { refs: 0, missing: ["(nenhum <use>)"] };
    const response = await fetch(file);
    const svg = await response.text();
    const missing = refs.map((ref) => ref.split("#")[1]).filter((id) => !svg.includes(`id="${id}"`));
    return { status: response.status, refs: refs.length, missing };
  });
  const sprite = run.checks.toolSprite;
  check(scope, sprite.status === 200 && sprite.refs > 0 && sprite.missing.length === 0, `faixa de ferramentas: ${sprite.refs} logos no sprite`, `sprite: ${JSON.stringify(sprite)}`);

  // Faixa: 1 cópia cobre a tela (loop sem buraco) e a velocidade fica legível
  run.checks.marquee = await page.evaluate(() => {
    const track = document.querySelector(".animate-marquee");
    const copy = track?.querySelector("ul");
    if (!track || !copy) return null;
    const seconds = parseFloat(getComputedStyle(track).animationDuration);
    const width = copy.getBoundingClientRect().width;
    return { width: Math.round(width), seconds, pxPerSecond: Math.round(width / seconds), coversViewport: width >= window.innerWidth };
  });
  const marquee = run.checks.marquee;
  check(
    scope,
    marquee?.coversViewport && marquee.pxPerSecond >= 40 && marquee.pxPerSecond <= 110,
    `faixa contínua a ${marquee?.pxPerSecond} px/s`,
    `faixa: ${JSON.stringify(marquee)}`,
  );

  // Página inteira (referência)
  run.screenshots.push(...(await fullPageShots(page, scope)));

  // 4) Lista de serviços
  await scrollToSection(page, "#servicos");
  const list = await serviceList(page);
  run.checks.services = list;
  check(
    scope,
    list.issues.length === 0,
    `lista de serviços abre, troca e leva ao case (${list.rows.length} linhas)`,
    `lista de serviços: ${list.issues.join("; ")}`,
  );

  // 4b) Serviço → Configurador: leva até as opções, com o serviço já marcado e à vista
  await scrollToSection(page, "#servicos");
  await page.locator("#servicos button", { hasText: "Orçamento" }).first().click();
  const fromService = await formLanding(page);
  run.checks.fromService = fromService;
  check(
    scope,
    fromService.checked.join() === "Site / Landing page" && fromService.checkedInView && landedOnForm(fromService),
    "botão do serviço leva ao formulário com ele marcado e à vista",
    `chegada pelo serviço: ${JSON.stringify(fromService)}`,
  );

  // 5) Configurador → WhatsApp
  // Interação real: toca no chip (label), como o usuário faria.
  const chip = (name, index = 0) => page.locator(`#orcamento label:has(> input[name="${name}"])`).nth(index);
  const next = page.locator("#orcamento form button[type=submit]");
  await next.click();
  await chip("objetivo").click();
  const goalChecked = await page.evaluate(() => Boolean(document.querySelector('#orcamento input[name="objetivo"]:checked')));
  check(scope, goalChecked, "chip de objetivo responde ao toque", "chip de objetivo não marcou");
  await next.click();
  await page.waitForTimeout(700);
  // O "Próximo" desmonta no último passo: o foco precisa seguir para o 1º campo (WCAG 2.4.3).
  const focusDataStep = await page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName);
  check(scope, focusDataStep === "briefing-nome", "foco vai para o Nome ao chegar no último passo (Seus dados)", `foco no último passo: ${focusDataStep}`);
  await page.fill("#briefing-nome", "Cliente Teste QA");
  await page.fill("#briefing-empresa", "@lojateste");
  await page.fill("#briefing-resumo", "Quero vender pelo celular com checkout no WhatsApp.");
  await page.waitForTimeout(300);
  const href = await page.locator('[data-testid="briefing-whatsapp"]').getAttribute("href");
  const decoded = href?.startsWith(WA_PREFIX) ? decodeURIComponent(href.slice(WA_PREFIX.length)) : null;
  run.checks.whatsapp = { href: href?.slice(0, 120), decoded };
  if (
    decoded &&
    decoded.includes("Cliente Teste QA") &&
    decoded.includes("Site / Landing page") &&
    decoded.includes("Objetivo: Novo site do zero") &&
    decoded.includes("@lojateste")
  ) {
    ok("link wa.me/5599991722391?text=… gerado com o briefing completo");
  } else {
    fail(scope, `link do WhatsApp inválido: ${href}`);
  }
  // O configurador não pergunta prazo nem investimento: a mensagem não pode trazer essas linhas.
  check(
    scope,
    Boolean(decoded) && !/Prazo:|Investimento:/.test(decoded),
    "mensagem do WhatsApp sem prazo/investimento",
    `mensagem ainda cita prazo/investimento: ${decoded}`,
  );
  run.screenshots.push(await shot(page, "07-configurador-dados", scope));
  const overflowDataStep = await horizontalOverflow(page);
  check(scope, overflowDataStep.overflow <= 1, "zero overflow no último passo do configurador", `overflow no último passo: ${overflowDataStep.overflow}px → ${overflowDataStep.offenders.join(", ")}`);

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

  // 8) Filtros (sem a quantidade de projetos à vista: pedido do Rui enquanto o portfólio é pequeno)
  const counts = await page.evaluate(() =>
    [...document.querySelectorAll("#projetos [role='group'] button, #projetos a[href='#orcamento']")]
      .map((element) => element.textContent.trim())
      .filter((text) => /\d/.test(text)),
  );
  check(scope, counts.length === 0, "projetos sem quantidade à vista", `quantidade à vista: ${counts.join(" | ")}`);
  await page.getByRole("button", { name: /Design & IA/ }).click();
  await page.waitForTimeout(900);
  const visibleCards = await page.locator("#projetos h3 button").count();
  check(scope, visibleCards === 3, "filtro Design & IA → 3 projetos", `filtro retornou ${visibleCards}`);
  await page.getByRole("button", { name: /Todos/ }).click();
  await page.waitForTimeout(700);

  // 8b) Teclado: Enter numa âncora interna leva o foco à seção (AnchorFocus)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(600);
  await page.focus("header a[data-cursor='ORÇAMENTO']");
  await page.keyboard.press("Enter");
  // O AnchorFocus move o foco no próximo quadro (rAF); com a máquina carregada o headless chega a
  // 1–3 quadros/s, então espera o estado (até 6 s) em vez de um tempo fixo.
  await page.waitForFunction(() => document.activeElement?.id === "orcamento", null, { timeout: 6000 }).catch(() => {});
  const focusedId = await page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName);
  check(scope, focusedId === "orcamento", "Enter em âncora leva o foco ao destino", `foco ficou em ${focusedId}`);

  // 9) "Pedir orçamento" mostra o formulário de cara, não só o título da seção. O passo 1 pode ter
  // ficado para trás no fluxo acima: volta a ele antes de conferir.
  await page.locator("#orcamento ol button").first().click();
  await page.waitForTimeout(700);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(400);
  await page.locator("header a[data-cursor='ORÇAMENTO']").click();
  const fromCta = await formLanding(page);
  run.checks.fromCta = fromCta;
  check(
    scope,
    fromCta.total > 0 && fromCta.inView === fromCta.total && landedOnForm(fromCta),
    `"Pedir orçamento" cai nas opções (${fromCta.inView}/${fromCta.total} à vista)`,
    `chegada pelo botão do header: ${JSON.stringify(fromCta)}`,
  );
  run.screenshots.push(await shot(page, "10-pedir-orcamento", scope));

  // 10) Touch targets (com serviços e trajetória abertos)
  await openLists(page);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  const small = await smallTouchTargets(page);
  run.checks.smallTouchTargets = small;
  check(scope, small.length === 0, "touch targets ≥ 44×44", `alvos < 44px: ${small.join(" | ")}`);

  // 11) 404
  const notFound = await page.goto(`${BASE_URL}/rota-inexistente-qa`, { waitUntil: "networkidle" });
  check(scope, notFound?.status() === 404, "404 com status correto", `404 status ${notFound?.status()}`);
  await page.waitForTimeout(4000); // o aviso de "preload sem uso" só sai ~3 s depois do load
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
  await openLists(page);
  const home = await horizontalOverflow(page);
  check("narrow", home.overflow <= 1, "zero overflow em 320px", `overflow 320px: ${home.overflow}px → ${home.offenders.join(", ")}`);
  const clippedNarrow = await clippedLabels(page);
  check("narrow", clippedNarrow.length === 0, "nenhum rótulo cortado em 320px", `rótulos cortados: ${clippedNarrow.join(" | ")}`);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(300);
  await shot(page, "01-hero", "narrow");
  // "Loja online" já responde o passo 2: ele vem marcado (services.ts → goal)
  await page.locator('#orcamento label:has(> input[name="servicos"])', { hasText: "Loja online" }).click();
  await page.locator("#orcamento form button[type=submit]").click();
  await page.waitForTimeout(450);
  const goal = await page.evaluate(
    () => document.querySelector('#orcamento input[name="objetivo"]:checked')?.closest("label")?.textContent?.trim() ?? null,
  );
  check("narrow", goal === "Loja online", "objetivo já vem marcado pelo serviço escolhido", `objetivo marcado: ${goal}`);
  await goToLastStep(page);
  const dataStep = await horizontalOverflow(page);
  check("narrow", dataStep.overflow <= 1, "zero overflow em 320px no último passo do configurador", `overflow 320px no último passo: ${dataStep.overflow}px → ${dataStep.offenders.join(", ")}`);
  await shot(page, "07-configurador-dados", "narrow");
  await context.close();

  await inBatches(LARGE_FONT_SCREENS, 3, (screen) => runLargeFont(browser, screen));
}

/**
 * Fonte do aparelho ampliada (ajuste do Android/navegador, WCAG 1.4.4): uma palavra que vaza alarga a página
 * inteira no celular e empurra o topo para fora da tela; um rótulo que não quebra sai cortado.
 */
async function runLargeFont(browser, { width, height, font }) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Page.enable");
  const standard = Math.round((16 * font) / 100);
  await cdp.send("Page.setFontSizes", { fontSizes: { standard, fixed: Math.round((13 * font) / 100) } });
  await page.goto(`${BASE_URL}/?tier=low`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  const rootSize = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
  const issues = [rootSize !== standard && `a emulação não pegou (raiz ${rootSize}px)`];
  const measure = async (where, root) => {
    const { overflow, offenders } = await horizontalOverflow(page);
    const cut = await cutText(page, root);
    if (overflow > 1) issues.push(`${where}: página ${overflow}px mais larga (${offenders.join(", ")})`);
    if (cut.length > 0) issues.push(`${where}: cortado ${cut.join(", ")}`);
  };
  issues.push(...(await headerState(page)).issues.map((issue) => `header: ${issue}`));
  await shot(page, `02-fonte-${font}-${width}`, "narrow");
  await openLists(page);
  await measure("página");
  const broken = await brokenWords(page);
  if (broken.length > 0) issues.push(`palavra partida no meio: ${broken.join(", ")}`);
  await goToLastStep(page);
  await measure("último passo", "#orcamento");
  await page.locator("#projetos article h3 button").first().click();
  await page.waitForTimeout(700);
  await measure("janela do case", "dialog[open]");
  const failures = issues.filter(Boolean);
  check(
    "narrow",
    failures.length === 0,
    `fonte do aparelho em ${font}% (${width}px): página não alarga, menu completo sem cobrir o cartão, títulos sem palavra partida e nada cortado, até no último passo e no case`,
    `fonte em ${font}% (${width}px): ${failures.join("; ")}`,
  );
  await context.close();
}

async function runScreens(browser) {
  console.log("\n▶ screens (telas de apoio, orbe parado)");
  await inBatches(SCREENS, 3, async (screen) => {
    const size = `${screen.width}×${screen.height}`;
    const context = await browser.newContext({
      viewport: { width: screen.width, height: screen.height },
      isMobile: Boolean(screen.touch),
      hasTouch: Boolean(screen.touch),
    });
    const page = await context.newPage();
    await page.goto(`${BASE_URL}/?tier=low`, { waitUntil: "networkidle" });
    // Preloader + entrada do cartão: espera o fim dela, porque com a máquina carregada 2 s fixos pegavam o
    // cartão ainda 16px abaixo do lugar.
    await page
      .waitForFunction(
        () => [...document.querySelectorAll("#top .hero-fade")].every((el) => el.getAnimations().every((item) => item.playState === "finished")),
        null,
        { timeout: 15_000 },
      )
      .catch(() => {});
    const { overflow, offenders } = await horizontalOverflow(page);
    const name = await nameGeometry(page);
    const orb = await orbPlacement(page);
    const fold = await page.evaluate(() => ({
      card: document.querySelector("#top .profile-card").getBoundingClientRect().bottom - window.innerHeight,
      offer: document.querySelector("#top .profile-offer").getBoundingClientRect().bottom - window.innerHeight,
      actions: document.querySelector("#top .profile-actions").getBoundingClientRect().bottom - window.innerHeight,
      strip: document.querySelector("#top").nextElementSibling.getBoundingClientRect().bottom - window.innerHeight,
      // fim da 1ª linha da bio
      bio: (() => {
        const bio = document.querySelector("#top .profile-bio p");
        return bio.getBoundingClientRect().top + parseFloat(getComputedStyle(bio).lineHeight) - window.innerHeight;
      })(),
    }));
    const bar = await headerState(page);
    const issues = [
      overflow > 1 && `overflow de ${overflow}px (${offenders.join(", ")})`,
      ...name.issues.map((issue) => `nome ${issue}`),
      ...orb.issues.map((issue) => `orbe ${issue}`),
      ...bar.issues.map((issue) => `header: ${issue}`),
      fold.offer > 1 && `"Sites, lojas online…" passa ${Math.round(fold.offer)}px da 1ª tela`,
      screen.fold === "bio" && fold.bio > 1 && `bio começa ${Math.round(fold.bio)}px abaixo da 1ª tela`,
      screen.fold === "card" && fold.card > 1 && `cartão passa ${Math.round(fold.card)}px da 1ª tela`,
      screen.fold === "actions" && fold.actions > 1 && `botões passam ${Math.round(fold.actions)}px da 1ª tela`,
      screen.fold === "strip" && Math.abs(fold.strip) > 1 && `faixa de ferramentas a ${Math.round(fold.strip)}px do fim da 1ª tela`,
    ].filter(Boolean);
    check("screens", issues.length === 0, `${screen.name} (${size}): nome e o que ele faz na 1ª tela, orbe no lugar, header completo e zero overflow`, `${screen.name} (${size}): ${issues.join("; ")}`);
    await shot(page, `${screen.width}x${screen.height}`, "screens");

    await openLists(page);
    if (screen.width >= 360) {
      const wrapped = await layoutIssues(page);
      await goToLastStep(page);
      wrapped.push(...(await layoutIssues(page, "#orcamento")));
      check(
        "screens",
        wrapped.length === 0,
        `${screen.name}: rótulos e contatos numa linha, ações dos cards alinhadas`,
        `${screen.name} (${size}): ${wrapped.join("; ")}`,
      );
    }
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));

    // Com o texto espaçado o nome pode quebrar: o banner tem de crescer junto
    await page.addStyleTag({ content: TEXT_SPACING });
    await page.waitForTimeout(300);
    const spaced = (await nameGeometry(page)).geometry;
    const spacedOverflow = (await horizontalOverflow(page)).overflow;
    const spacedCut = await cutText(page);
    check(
      "screens",
      Boolean(spaced?.inBanner && spaced.clearOfPhoto) && spacedOverflow <= 1 && spacedCut.length === 0,
      `${screen.name}: nome inteiro no banner e nada cortado com espaçamento de texto ampliado`,
      `${screen.name}, espaçamento de texto ampliado: overflow ${spacedOverflow}px, cortado [${spacedCut.join(", ")}], nome ${JSON.stringify(spaced)}`,
    );
    await context.close();
  });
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
  const state = await page.evaluate(() => {
    const card = document.querySelector("#top .profile-card");
    return {
      render: document.querySelector("[data-render]")?.getAttribute("data-render") ?? null,
      canvas: document.querySelectorAll("canvas").length,
      preloaderHidden: getComputedStyle(document.querySelector(".preloader") ?? document.body).display === "none",
      cardOpacity: card ? getComputedStyle(card).opacity : null,
    };
  });
  check("reduced", state.render === "fallback" && state.canvas === 0, "reduced motion → orbe parado do banner, zero WebGL", JSON.stringify(state));
  check("reduced", !(await orbMoves(page)), "orbe parado de verdade", "o trecho do orbe mudou entre duas capturas");
  check("reduced", state.preloaderHidden, "preloader oculto em reduced motion", "preloader visível");
  check("reduced", state.cardOpacity === "1", "cartão de perfil visível sem esperar a animação (opacity 1)", `cartão: ${JSON.stringify(state)}`);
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
  const state = await page.evaluate(() => {
    const css = (selector) => {
      const el = document.querySelector(selector);
      return el ? getComputedStyle(el) : null;
    };
    return {
      cursor: Boolean(document.querySelector(".cursor-root")),
      hiddenNativeCursor: document.documentElement.classList.contains("has-custom-cursor"),
      socialBorder: css(".social-key")?.borderTopStyle ?? null,
      glassFilter: css(".glass-name")?.filter ?? null,
      bannerImage: css(".profile-banner")?.backgroundImage ?? null,
      orbLayer: css(".banner-scene")?.display ?? null,
      canvas: document.querySelectorAll("canvas").length,
      serviceArrow: css(".service-row[data-open] .service-arrow")?.opacity ?? null,
      serviceFigure: css(".service-panel[data-open] .service-figure")?.backgroundColor ?? null,
    };
  });
  check("forced", !state.cursor && !state.hiddenNativeCursor, "alto contraste → cursor do sistema (mira não monta)", JSON.stringify(state));
  check("forced", state.socialBorder === "solid", "ícones das redes com aro visível em alto contraste", JSON.stringify(state));
  check(
    "forced",
    state.glassFilter === "none" && state.bannerImage === "none",
    "cartão em cores do sistema: nome sem vidro e banner sem imagem",
    JSON.stringify(state),
  );
  check("forced", state.orbLayer === "none" && state.canvas === 0, "orbe fora do cartão, sem abrir WebGL", JSON.stringify(state));
  check(
    "forced",
    state.serviceArrow === "1" && state.serviceFigure === "rgb(0, 0, 0)",
    "serviço aberto marcado pela seta (não só pela cor) e desenho sobre o preto dele",
    JSON.stringify(state),
  );
  await shot(page, "01-hero", "forced");
  check("forced", issues.length === 0, "console limpo", issues.join(" | "));
  await context.close();
}

/** prefers-contrast: more → o vidro vira texto branco sólido (fallback do globals.css). */
async function runHighContrast(browser) {
  console.log("\n▶ prefers-contrast: more (1440×900)");
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, contrast: "more" });
  const page = await context.newPage();
  const issues = [];
  page.on("console", (msg) => ["error", "warning"].includes(msg.type()) && issues.push(msg.text()));
  page.on("pageerror", (error) => issues.push(error.message));
  await page.goto(`${BASE_URL}/?tier=high`, { waitUntil: "networkidle" });
  await page.waitForTimeout(2500);
  const state = await page.evaluate(() => {
    const name = document.querySelector(".glass-name");
    const style = name ? getComputedStyle(name) : null;
    return {
      contrastMore: matchMedia("(prefers-contrast: more)").matches,
      filter: style?.filter ?? null,
      textFill: style?.getPropertyValue("-webkit-text-fill-color") ?? null,
    };
  });
  const solidFill = Boolean(state.textFill) && !/^(?:transparent|rgba\(.*,\s*0\))$/.test(state.textFill);
  check(
    "contrast",
    state.contrastMore && state.filter === "none" && solidFill,
    "mais contraste → nome em texto sólido, sem vidro",
    JSON.stringify(state),
  );
  await shot(page, "01-hero", "contrast");
  check("contrast", issues.length === 0, "console limpo", issues.join(" | "));
  await context.close();
}

const PARTS = {
  ...Object.fromEntries(VIEWPORTS.map((viewport) => [viewport.name, (browser) => runViewport(browser, viewport)])),
  narrow: runNarrow,
  screens: runScreens,
  reduced: runReducedMotion,
  forced: runForcedColors,
  contrast: runHighContrast,
};

/**
 * Servidor local tem de ser o desta build: outra pasta na mesma porta (ou um servidor antigo) faria o
 * QA aprovar a versão errada. Site publicado (BASE_URL remoto) não passa por aqui.
 */
async function assertSameBuild() {
  if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(BASE_URL)) return;
  const id = (await readFile(new URL("../.next/BUILD_ID", import.meta.url), "utf8").catch(() => "")).trim();
  const html = await fetch(BASE_URL).then((response) => response.text(), () => null);
  if (html === null) throw new Error(`Nenhum servidor em ${BASE_URL}: rode "npm run build && npx next start -p <porta>".`);
  if (!id || !html.includes(id)) {
    throw new Error(`O servidor em ${BASE_URL} não é o desta build: reinicie depois do build ou use outra porta (BASE_URL).`);
  }
}

async function main() {
  const only = (process.env.QA_ONLY ?? "").split(",").map((part) => part.trim()).filter(Boolean);
  const unknown = only.filter((part) => !Object.hasOwn(PARTS, part));
  if (unknown.length > 0) throw new Error(`QA_ONLY desconhecido: ${unknown.join(", ")} (use ${Object.keys(PARTS).join(", ")})`);
  const parts = only.length > 0 ? only : Object.keys(PARTS);

  await assertSameBuild();
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch({
    executablePath: CHROME,
    headless: process.env.HEADED ? false : true,
    args: [
      // WebGL por software (SwiftShader): o orbe do banner renderiza no headless, e com ?tier= o
      // useDeviceCapability só mantém o tier se o probe de WebGL passar (senão cai para low).
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
      "--ignore-gpu-blocklist",
      // …mas a pintura da página fica na CPU: na GPU simulada, a 1ª pintura do filtro de vidro do
      // nome levava ~10 s e atrasava tudo (foco, WebGL). Num aparelho real isso não existe.
      "--disable-gpu-rasterization",
    ],
  });
  try {
    for (const part of parts) await PARTS[part](browser);
  } finally {
    await browser.close();
  }
  report.parts = parts;
  report.finishedAt = new Date().toISOString();
  const reportFile = only.length > 0 ? `report-${parts.join("-")}.json` : "report.json";
  await writeFile(join(OUT, reportFile), JSON.stringify(report, null, 2));
  const verdict = report.failures.length === 0 ? "✓ QA aprovado" : `✗ ${report.failures.length} falha(s)`;
  console.log(`\n${verdict}${only.length > 0 ? ` (só ${parts.join(", ")})` : ""} — artefatos em ./qa-artifacts`);
  process.exit(report.failures.length === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
