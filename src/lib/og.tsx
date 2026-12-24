import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { hasCustomDomain, siteConfig } from "@/data/site-config";

/**
 * Renderização compartilhada das imagens sociais (OG/Twitter) e ícones.
 * Fontes .woff estáticas (Satori não aceita woff2/variáveis) em src/assets/fonts.
 * As rotas são estáticas: geradas no build, sem custo em runtime.
 */

const fontsDir = join(process.cwd(), "src/assets/fonts");

export async function loadOgFonts() {
  const [syneBold, syneExtra, mono] = await Promise.all([
    readFile(join(fontsDir, "syne-latin-700-normal.woff")),
    readFile(join(fontsDir, "syne-latin-800-normal.woff")),
    readFile(join(fontsDir, "geist-mono-latin-400-normal.woff")),
  ]);
  return [
    { name: "Syne", data: syneBold, weight: 700 as const, style: "normal" as const },
    { name: "Syne", data: syneExtra, weight: 800 as const, style: "normal" as const },
    { name: "Geist Mono", data: mono, weight: 400 as const, style: "normal" as const },
  ];
}

export const socialImageSize = { width: 1200, height: 630 };
export const socialImageAlt = `${siteConfig.name} — sites, lojas online e sistemas sob medida`;

export async function renderSocialImage() {
  const fonts = await loadOgFonts();
  // Sem domínio próprio ainda (pré Registro.br): mostra o posicionamento no lugar da URL.
  const domain = hasCustomDomain
    ? siteConfig.url.replace(/^https?:\/\//, "")
    : siteConfig.availability.service;
  // A mesma linha que fica sob o nome no cartão do hero ("Dev · AI Eng").
  const tagline = siteConfig.profile.tagline.map((part) => part.text).join(" · ");
  const verticals = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100];
  const horizontals = [105, 210, 315, 420, 525];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "#000",
          color: "#fff",
          fontFamily: "Syne",
        }}
      >
        {verticals.map((x) => (
          <div
            key={`v${x}`}
            style={{ position: "absolute", left: x, top: 0, width: 1, height: 630, background: "rgba(255,255,255,0.06)" }}
          />
        ))}
        {horizontals.map((y) => (
          <div
            key={`h${y}`}
            style={{ position: "absolute", top: y, left: 0, height: 1, width: 1200, background: "rgba(255,255,255,0.06)" }}
          />
        ))}

        {/* Esfera cromada P&B */}
        <div
          style={{
            position: "absolute",
            left: 700,
            top: 80,
            width: 470,
            height: 470,
            borderRadius: 470,
            display: "flex",
            backgroundImage:
              "radial-gradient(circle at 34% 28%, #ffffff 0%, #d6d6d6 8%, #5a5a5a 30%, #141414 56%, #000000 74%)",
            border: "1px solid rgba(255,255,255,0.16)",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 470,
              height: 470,
              borderRadius: 470,
              backgroundImage:
                "linear-gradient(160deg, rgba(255,255,255,0) 38%, rgba(255,255,255,0.32) 50%, rgba(255,255,255,0) 62%)",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 470,
              height: 470,
              borderRadius: 470,
              backgroundImage: "radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 56%, rgba(0,0,0,0.85) 72%)",
            }}
          />
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 1200,
            height: 630,
            backgroundImage: "linear-gradient(90deg, #000 0%, rgba(0,0,0,0.92) 42%, rgba(0,0,0,0.1) 70%, rgba(0,0,0,0) 100%)",
          }}
        />

        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            padding: "56px 64px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontFamily: "Geist Mono",
              fontSize: 18,
              letterSpacing: 4,
              color: "#8a8a8a",
            }}
          >
            <span>SITES · LOJAS ONLINE · SISTEMAS SOB MEDIDA</span>
            <span>RB/26</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 118, fontWeight: 800, letterSpacing: -5, lineHeight: 0.9 }}>RUI BARBOSA</div>
            <div
              style={{
                marginTop: 28,
                fontSize: 48,
                fontWeight: 700,
                letterSpacing: -1.4,
                lineHeight: 1.05,
                color: "#a3a3a3",
              }}
            >
              {tagline}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontFamily: "Geist Mono",
              fontSize: 18,
              letterSpacing: 4,
              color: "#a3a3a3",
              borderTop: "1px solid rgba(255,255,255,0.14)",
              paddingTop: 22,
            }}
          >
            <span>{domain.toUpperCase()}</span>
            <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ width: 8, height: 8, borderRadius: 8, background: "#fff" }} />
              DISPONÍVEL PARA PROJETOS
            </span>
          </div>
        </div>
      </div>
    ),
    { ...socialImageSize, fonts },
  );
}

export async function renderMonogram(size: number) {
  const fonts = await loadOgFonts();
  const inset = Math.max(1, Math.round(size * 0.06));
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#000",
          position: "relative",
        }}
      >
        {size >= 64 ? (
          <div
            style={{
              position: "absolute",
              left: inset,
              top: inset,
              right: inset,
              bottom: inset,
              border: "1px solid rgba(255,255,255,0.22)",
            }}
          />
        ) : null}
        <div
          style={{
            fontFamily: "Syne",
            fontWeight: 800,
            fontSize: Math.round(size * 0.5),
            letterSpacing: -Math.round(size * 0.03),
            color: "#fff",
            lineHeight: 1,
          }}
        >
          {siteConfig.monogram}
        </div>
      </div>
    ),
    { width: size, height: size, fonts },
  );
}
