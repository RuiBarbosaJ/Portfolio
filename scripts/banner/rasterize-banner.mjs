// Rasteriza src/assets/profile/banner.svg em 2× com o Chrome do sistema. Gera, na mesma pasta:
//   banner.webp    o banner inteiro (3216×804), já com o orbe de metal líquido parado no lugar do sol
//   sun-back.webp  o trecho do orbe sem ele e sem as ondas da frente: céu, 1ª onda e aro
//   sun-front.webp o mesmo trecho só com as ondas da frente e a sombra delas (fundo transparente)
// A cena WebGL (components/three/banner-orb.tsx) entra entre os dois trechos. O orbe parado é o 1º
// quadro dela (mesmos shaders e parâmetros, de components/three/shaders.ts): a troca não dá salto.
// Por que bitmap: o SVG tem 14 desfoques (sombras das ondas) que o navegador refazia a cada pintura
// do cartão (2× por pintura: banner + recorte do nome em vidro). 2× cobre o celular (DPR 3, banner
// 4:3) e o desktop (DPR 2).
// uso: node scripts/banner/rasterize-banner.mjs   (Node ≥ 22.18: importa .ts direto)
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { liquidMetalFragmentShader, liquidMetalVertexShader, orbScene } from "../../src/components/three/shaders.ts";

const root = fileURLToPath(new URL("../../", import.meta.url));
const assets = `${root}src/assets/profile/`;
const W = 1608;
const H = 402;
const SCALE = 2;
/**
 * Trecho do orbe em unidades do SVG: quadrado centrado no sol, cortado embaixo, já dentro da duna.
 * Largo o bastante para o aro e as ondulações, sem encostar nos pontinhos do céu (x 1112 e 1372).
 * Os mesmos números estão em .banner-orb (globals.css).
 */
const STAGE = { x: 1125, y: 31.5, side: 230, height: 160 };
const CLIP = { x: STAGE.x, y: STAGE.y, width: STAGE.side, height: STAGE.height };
const ORIGIN = "http://banner.local";

const svg = await readFile(`${assets}banner.svg`, "utf8");
const hide = (ids) => svg.replace("<defs>", `<style>${ids}{display:none}</style><defs>`);
if (!svg.includes('<g id="orbe">')) throw new Error("banner.svg sem o grupo #orbe: rode build-banner.py");

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome",
  headless: true,
  args: ["--force-color-profile=srgb", "--hide-scrollbars", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});

/** Desenha um SVG e devolve o PNG do recorte (transparente onde o SVG não pinta). */
async function draw(source, clip) {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE });
  const src = `data:image/svg+xml;base64,${Buffer.from(source).toString("base64")}`;
  await page.setContent(`<body style="margin:0;background:transparent"><img src="${src}" width="${W}" height="${H}" style="display:block"></body>`);
  await page.waitForFunction(() => document.images[0]?.complete && document.images[0].naturalWidth > 0);
  const png = await page.screenshot({ clip, type: "png", omitBackground: true });
  await page.close();
  return png;
}

/** 1º quadro da cena WebGL (o mesmo cálculo de liquid-metal-canvas.tsx), com 3× de superamostragem. */
async function renderOrb() {
  const page = await browser.newPage();
  await page.route(`${ORIGIN}/**`, async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/") return route.fulfill({ contentType: "text/html", body: "<!doctype html>" });
    return route.fulfill({ contentType: "text/javascript", path: `${root}node_modules/three/build${path}` });
  });
  await page.goto(`${ORIGIN}/`);
  const size = STAGE.side * SCALE;
  const dataUrl = await page.evaluate(
    async ({ vertexShader, fragmentShader, scene: s, pixels }) => {
      const THREE = await import("/three.module.js");
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      renderer.setSize(pixels, pixels, false);
      const camera = new THREE.PerspectiveCamera(s.camera.fov, 1, 0.1, 30);
      camera.position.z = s.camera.distance;
      const viewport = 2 * Math.tan(THREE.MathUtils.degToRad(s.camera.fov / 2)) * s.camera.distance;
      const uniforms = {
        uTime: { value: s.startTime },
        uAmplitude: { value: s.amplitude },
        uFrequency: { value: s.frequency },
        uScroll: { value: 0 },
        uPointerDir: { value: new THREE.Vector3(0, 0, 1) },
        uPointerStrength: { value: 0 },
      };
      const mesh = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1, s.detail),
        new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms }),
      );
      mesh.rotation.set(s.startTime * s.spin.x, s.startTime * s.spin.y, 0);
      mesh.scale.setScalar(viewport * s.scale);
      const scene = new THREE.Scene();
      scene.add(mesh);
      renderer.render(scene, camera);
      return renderer.domElement.toDataURL("image/png");
    },
    { vertexShader: liquidMetalVertexShader, fragmentShader: liquidMetalFragmentShader, scene: orbScene, pixels: size * 3 },
  );
  await page.close();
  return sharp(Buffer.from(dataUrl.split(",")[1], "base64")).resize(size, size, { kernel: "lanczos3" }).png().toBuffer();
}

async function save(name, png, options) {
  const webp = await sharp(png).webp({ quality: 82, effort: 6, smartSubsample: true, ...options }).toBuffer();
  await writeFile(`${assets}${name}`, webp);
  const { width, height } = await sharp(webp).metadata();
  console.log(`${name} ${width}×${height} · ${(webp.length / 1024).toFixed(1)} KB`);
}

try {
  const orb = await renderOrb();
  const still = `<image href="data:image/png;base64,${orb.toString("base64")}" x="${STAGE.x}" y="${STAGE.y}" width="${STAGE.side}" height="${STAGE.side}"/>`;
  const withOrb = svg.replace(/(<g id="orbe">)[\s\S]*?(<\/g>)/, `$1${still}$2`);
  const [banner, back, front] = await Promise.all([
    draw(withOrb, { x: 0, y: 0, width: W, height: H }),
    draw(hide("#orbe,#frente"), CLIP),
    draw(hide("#fundo,#orbe,#grao"), CLIP),
  ]);
  await Promise.all([
    save("banner.webp", await sharp(banner).removeAlpha().png().toBuffer()),
    save("sun-back.webp", await sharp(back).removeAlpha().png().toBuffer()),
    save("sun-front.webp", front, { alphaQuality: 90 }),
  ]);
  // Conferência: céu + orbe + duna, montados como na página, têm de repetir o trecho do banner.
  const height = STAGE.height * SCALE;
  const cut = await sharp(orb).extract({ left: 0, top: 0, width: STAGE.side * SCALE, height }).toBuffer();
  const raw = (image) => sharp(image).removeAlpha().raw().toBuffer();
  const live = await raw(await sharp(back).composite([{ input: cut }, { input: front }]).png().toBuffer());
  const base = await raw(
    await sharp(banner).extract({ left: STAGE.x * SCALE, top: STAGE.y * SCALE, width: STAGE.side * SCALE, height }).png().toBuffer(),
  );
  const drift = live.reduce((sum, value, i) => sum + Math.abs(value - base[i]), 0) / live.length;
  console.log(`diferença média entre o orbe parado e a 1ª cena: ${drift.toFixed(2)} de 255${drift > 2 ? "  ← ALTA, confira STAGE" : ""}`);
} finally {
  await browser.close();
}
