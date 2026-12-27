import type { Metadata, Viewport } from "next";
import { Geist_Mono, Inter, Syne } from "next/font/google";
import type { ReactNode } from "react";
import { AppProviders } from "@/components/providers/app-providers";
import { preloaderBootScript } from "@/components/ui/preloader";
import { siteConfig } from "@/data/site-config";
import "./globals.css";

const syne = Syne({ subsets: ["latin"], variable: "--font-syne", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: siteConfig.title, template: `%s — ${siteConfig.name}` },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  keywords: [...siteConfig.keywords],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "/",
    siteName: siteConfig.name,
    title: siteConfig.title,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  // iOS: não transformar telefone/e-mail em links azuis (paleta P&B estrita).
  formatDetection: { telephone: false, email: false, address: false },
  category: "technology",
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/** Sem JS: conteúdo com reveal nunca fica invisível; serviços e trajetória aparecem todos abertos. */
const noScriptStyles =
  "<style>[data-reveal]{opacity:1!important;transform:none!important}" +
  ".service-index{display:block!important}.service-panel{display:block!important;visibility:visible!important}" +
  ".service-figure:empty{display:none}.drawing *{animation:none!important}" +
  ".journey-detail{display:block!important}.fold-sign{display:none!important}</style>";

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="pt-BR"
      className={`${syne.variable} ${inter.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Antes da 1ª pintura: preloader (1× por sessão). */}
        <script dangerouslySetInnerHTML={{ __html: preloaderBootScript }} />
        <noscript dangerouslySetInnerHTML={{ __html: noScriptStyles }} />
      </head>
      <body>
        <a href="#conteudo" className="skip-link">
          Pular para o conteúdo
        </a>
        <AppProviders>{children}</AppProviders>
        <div aria-hidden="true" className="grain" />
      </body>
    </html>
  );
}
