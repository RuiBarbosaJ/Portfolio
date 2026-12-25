/**
 * Capas dos projetos: fotografa os sites no ar e monta a cena 16:10 (janela do navegador + celular)
 * em public/projects/<slug>.webp (1600×1000). `banners-lojas` fotografa os banners das lojas, um a um
 * (public/projects/banners/), e monta a capa do case com eles.
 *
 *   npm run covers              todas
 *   npm run covers -- lk-stored só uma
 *
 * O resultado do Auxiliador Fiscal usa os arquivos SINTÉTICOS de teste daquele repositório: passe a pasta
 * em AUXILIADOR_FIXTURES. Nunca use arquivo de cliente aqui: a capa é pública.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright-core";

const OUT = path.resolve("public/projects");
const DESKTOP = { width: 1120, height: 780 };
const PHONE = { width: 390, height: 800 };
const FIXTURES = process.env.AUXILIADOR_FIXTURES;

/** Lê os arquivos sintéticos na Busca DIFA (tudo roda no navegador, nada é enviado). */
async function readSyntheticSped(page) {
  if (!FIXTURES) throw new Error("defina AUXILIADOR_FIXTURES (pasta tests/fixtures do auxiliador-web)");
  await page.getByLabel("Arquivo SPED").setInputFiles(path.join(FIXTURES, "entrada-difa.txt"));
  await page.getByLabel("Planilha do Alterdata").setInputFiles(path.join(FIXTURES, "planilha-difa-sintetica.xls"));
  for (const name of [/DIFA/, /ANTEC/, /^ST/]) await page.getByRole("checkbox", { name }).check();
  await page.getByRole("button", { name: "Ler arquivos" }).click();
  const result = page.getByText(/\d+ notas? com ajuste/).first();
  await result.waitFor();
  await result.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 150));
}

const COVERS = [
  {
    slug: "lk-stored",
    desktop: { url: "https://www.luckystored.com.br/colecao/masculino" },
    phone: { url: "https://www.luckystored.com.br/produto/camiseta-malha-gold-azul-marinho" },
  },
  {
    // Só a home: as peças ainda são de exemplo.
    slug: "jm-style",
    desktop: { url: "https://www.jmstylee.com.br/" },
    phone: { url: "https://www.jmstylee.com.br/" },
  },
  {
    slug: "facilita-sped",
    desktop: { url: "https://facilita-sped.vercel.app/" },
    phone: { url: "https://facilita-sped.vercel.app/" },
  },
  {
    slug: "auxiliador-fiscal",
    desktop: { url: "https://auxiliador-fiscal.vercel.app/sped/difa/", prepare: readSyntheticSped },
    phone: { url: "https://auxiliador-fiscal.vercel.app/" },
  },
];

/**
 * Banners desenhados para as lojas. A capa principal da LK (a dos MCs) fica de fora: a arte veio pronta.
 * `bleed`: na JM as peças saem por cima do cartão.
 */
const BANNER_STORES = [
  {
    url: "https://www.luckystored.com.br/",
    bleed: 0,
    banners: [
      ["lk-drop", ".drop", "DROP NOVO"],
      ["lk-camisas", ".cat-banner", "Camisas"],
      ["lk-calcas", ".cat-banner", "Calças"],
      ["lk-bermudas", ".cat-banner", "Bermudas"],
      ["lk-calcados", ".cat-banner", "Calçados"],
      ["lk-acessorios", ".cat-banner", "Acessórios"],
    ],
  },
  {
    url: "https://www.jmstylee.com.br/",
    bleed: 24,
    banners: [
      ["jm-camisetas", ".be", "CAMISETAS"],
      ["jm-polos", ".be", "POLOS"],
      ["jm-bermudas", ".be", "BERMUDAS"],
      ["jm-calcas", ".be", "CALÇAS"],
      ["jm-jaquetas", ".be", "JAQUETAS"],
      ["jm-calcados", ".be", "CALÇADOS"],
    ],
  },
];

const BANNER_COVER = [
  ["jm-calcas", "lk-camisas"],
  ["lk-calcados", "jm-bermudas"],
  ["jm-polos", "lk-acessorios"],
];

const dataUrl = (png) => `data:image/png;base64,${png.toString("base64")}`;

/** WebP pelo próprio Chrome: sem dependência de conversor. */
async function saveWebp(browser, png, width, file) {
  const page = await browser.newPage();
  const [data, height] = await page.evaluate(
    async ([src, targetWidth]) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      const targetHeight = Math.round((img.naturalHeight / img.naturalWidth) * targetWidth);
      const canvas = Object.assign(document.createElement("canvas"), { width: targetWidth, height: targetHeight });
      const context = canvas.getContext("2d");
      context.imageSmoothingQuality = "high";
      context.drawImage(img, 0, 0, targetWidth, targetHeight);
      return [canvas.toDataURL("image/webp", 0.82).split(",")[1], targetHeight];
    },
    [dataUrl(png), width],
  );
  await page.close();
  const buffer = Buffer.from(data, "base64");
  await writeFile(path.join(OUT, file), buffer);
  console.log(`${file} · ${width}×${height} · ${Math.round(buffer.length / 1024)} KB`);
}

async function shootScene(browser, html) {
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  await page.setContent(html);
  await page.evaluate(() => Promise.all([...document.images].map((img) => img.decode())));
  const png = await page.screenshot();
  await page.close();
  return png;
}

async function captureBanners(browser, { url, bleed, banners }) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    deviceScaleFactor: 2,
    locale: "pt-BR",
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: "load", timeout: 60_000 });
  await cleanPage(page);
  const shots = [];
  for (const [name, selector, text] of banners) {
    const banner = page.locator(selector).filter({ hasText: text }).first();
    await banner.evaluate((el) => {
      el.style.borderRadius = "0";
      window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 180);
    });
    // As peças carregam sob demanda, às vezes depois do cartão: espera todas antes da foto.
    const handle = await banner.elementHandle();
    await page.waitForFunction(
      (el) => {
        const images = [...el.querySelectorAll("img")].filter((img) => img.checkVisibility());
        return images.length > 0 && images.every((img) => img.complete && img.naturalWidth > 0);
      },
      handle,
      { timeout: 20_000 },
    );
    await page.waitForTimeout(700);
    const box = await banner.boundingBox();
    const clip = { x: box.x, y: Math.round(box.y) - bleed, width: box.width, height: Math.floor(box.height) + bleed };
    shots.push([name, await page.screenshot({ clip })]);
  }
  await context.close();
  return shots;
}

async function makeBanners(browser) {
  await mkdir(path.join(OUT, "banners"), { recursive: true });
  const shots = (await Promise.all(BANNER_STORES.map((store) => captureBanners(browser, store)))).flat();
  await Promise.all(shots.map(([name, png]) => saveWebp(browser, png, 1280, `banners/${name}.webp`)));
  const byName = Object.fromEntries(shots);
  const rows = BANNER_COVER.map(
    (names, i) =>
      `<div style="margin-left:${[-60, -430, -60][i]}px">${names.map((name) => `<img src="${dataUrl(byName[name])}">`).join("")}</div>`,
  ).join("");
  const html = `<!doctype html><style>*{margin:0}body{width:1600px;height:1000px;overflow:hidden;background:#050505;
    display:flex;flex-direction:column;justify-content:center;gap:28px}
    div{display:flex;gap:28px}img{height:316px;flex:none}</style>${rows}`;
  await saveWebp(browser, await shootScene(browser, html), 1600, "banners-lojas.webp");
}

/** Sem barra de rolagem (nem o espaço reservado para ela) e sem botão flutuante por cima do conteúdo. */
async function cleanPage(page) {
  await page.addStyleTag({ content: "html{scrollbar-gutter:auto!important;scrollbar-width:none!important}" });
  await page.evaluate(() => {
    for (const el of document.querySelectorAll("a, button")) {
      if (!/whatsapp/i.test(`${el.ariaLabel} ${el.textContent} ${el.getAttribute("href")}`)) continue;
      for (let node = el; node && node !== document.body; node = node.parentElement) {
        if (getComputedStyle(node).position === "fixed" && node.offsetWidth < 120) node.style.visibility = "hidden";
      }
    }
  });
}

async function capture(browser, { url, prepare }, viewport, isMobile) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 2,
    isMobile,
    hasTouch: isMobile,
    locale: "pt-BR",
    colorScheme: "dark",
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: "load", timeout: 60_000 });
  await cleanPage(page);
  await page.waitForTimeout(3000);
  await prepare?.(page);
  await page.waitForTimeout(500);
  const png = await page.screenshot();
  await context.close();
  return dataUrl(png);
}

const SCENE_BACKGROUND = `*{box-sizing:border-box;margin:0}
  body{width:1600px;height:1000px;overflow:hidden;position:relative;background:#050505;
    background-image:radial-gradient(60% 60% at 60% 40%,rgba(255,255,255,.12),transparent),
      linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);
    background-size:auto,80px 80px,80px 80px}`;

const scene = (desktop, phone, host) => `<!doctype html><style>
  ${SCENE_BACKGROUND}
  .window{position:absolute;left:80px;top:80px;width:1320px;border:1px solid rgba(255,255,255,.3);background:#0a0a0a}
  .bar{height:44px;display:flex;align-items:center;gap:10px;padding:0 18px;border-bottom:1px solid rgba(255,255,255,.16);
    font:15px monospace;letter-spacing:.08em;color:#a3a3a3}
  .bar i{width:10px;height:10px;border-radius:50%;background:#555}.bar span{margin-left:14px}
  img{display:block;width:100%}
  .phone{position:absolute;right:80px;top:180px;width:390px;padding:10px;border-radius:46px;background:#000;
    border:1.5px solid rgba(255,255,255,.55);box-shadow:0 0 0 10px rgba(5,5,5,.55),0 40px 90px #000}
  .phone img{border-radius:35px}
</style><div class="window"><div class="bar"><i></i><i></i><i></i><span>${host}</span></div><img src="${desktop}"></div>
<div class="phone"><img src="${phone}"></div>`;

async function makeCover(browser, cover) {
  const [desktop, phone] = await Promise.all([
    capture(browser, cover.desktop, DESKTOP, false),
    capture(browser, cover.phone, PHONE, true),
  ]);
  const host = new URL(cover.desktop.url).host.replace(/^www\./, "");
  await saveWebp(browser, await shootScene(browser, scene(desktop, phone, host)), 1600, `${cover.slug}.webp`);
}

/** Projeto em construção: só o ícone da marca, no mesmo fundo das outras capas. */
async function makeIconCover(browser) {
  if (!process.env.ASTRA_ICON) {
    console.log("gestor-astra: pulado (defina ASTRA_ICON com o SVG do ícone)");
    return;
  }
  const icon = await readFile(process.env.ASTRA_ICON, "base64");
  const html = `<!doctype html><style>${SCENE_BACKGROUND}
    body{display:grid;place-items:center}img{width:460px}</style><img src="data:image/svg+xml;base64,${icon}">`;
  await saveWebp(browser, await shootScene(browser, html), 1600, "gestor-astra.webp");
}

const jobs = {
  ...Object.fromEntries(COVERS.map((cover) => [cover.slug, (browser) => makeCover(browser, cover)])),
  "banners-lojas": makeBanners,
  "gestor-astra": makeIconCover,
};
const only = process.argv.slice(2);
const unknown = only.filter((slug) => !Object.hasOwn(jobs, slug));
if (unknown.length > 0) throw new Error(`capa desconhecida: ${unknown.join(", ")} (use ${Object.keys(jobs).join(", ")})`);

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome" });
try {
  await mkdir(OUT, { recursive: true });
  for (const slug of only.length > 0 ? only : Object.keys(jobs)) await jobs[slug](browser);
} finally {
  await browser.close();
}
