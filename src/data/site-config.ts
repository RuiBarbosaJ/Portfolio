/**
 * Fonte única dos dados oficiais do site.
 * Qualquer link, contato ou texto institucional deve sair daqui —
 * nunca duplicar valores hardcoded em componentes.
 */

/**
 * URL pública (canonical, OpenGraph, sitemap, JSON-LD).
 * 1. NEXT_PUBLIC_SITE_URL → domínio próprio (ex.: comprado no Registro.br).
 * 2. Domínio de produção da Vercel (variável de sistema exposta no build).
 * 3. localhost (dev / build local sem configuração).
 */
const customDomain = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
const vercelDomain = process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL?.trim();
const siteUrl = customDomain || (vercelDomain ? `https://${vercelDomain}` : "http://localhost:3000");

/** true só quando o domínio próprio já foi configurado. */
export const hasCustomDomain = Boolean(customDomain);

/** O que o Rui faz, numa linha: 1ª tela do site e título da página (aba, Google e links compartilhados). */
const offer = "Sites, lojas online e sistemas sob medida";

export const siteConfig = {
  name: "Rui Barbosa",
  signature: "RUI BARBOSA",
  monogram: "RB",
  role: "Desenvolvedor web & criador de produtos digitais",
  url: siteUrl,
  locale: "pt-BR",
  title: `Rui Barbosa — ${offer}`,
  description:
    "Projeto e desenvolvo sites, lojas online e sistemas sob medida. Estética precisa, performance real em qualquer tela e estrutura pensada para transformar visita em cliente.",
  keywords: [
    "criação de sites",
    "site profissional",
    "landing page",
    "loja online sob medida",
    "e-commerce",
    "sistema web sob medida",
    "SaaS",
    "desenvolvedor web",
    "UI/UX design",
    "automação com IA",
    "Imperatriz MA",
    "Rui Barbosa",
  ],
  location: {
    city: "Imperatriz",
    state: "MA",
    country: "BR",
    label: "Imperatriz, MA — Brasil",
    /** No cartão do hero, no celular: cabe na mesma linha de "Informações de contato". */
    shortLabel: "Imperatriz, MA",
    coordinates: "05°31′S · 47°28′W",
    timezone: "America/Fortaleza",
  },
  availability: {
    status: "DISPONÍVEL PARA PROJETOS",
    service: "Atendimento remoto para todo o Brasil",
  },
  contact: {
    whatsapp: {
      /** Formato internacional exigido pelo wa.me (sem +, espaços ou traços). */
      number: "5599991722391",
      display: "(99) 99172-2391",
      defaultMessage:
        "Olá, Rui! Vim pelo seu site e quero conversar sobre um projeto.",
    },
    email: "ruibarbosadev@gmail.com",
    instagram: {
      url: "https://www.instagram.com/rrui.barbosa/",
      handle: "@rrui.barbosa",
    },
  },
  /** Reaproveitados do repositório v1 (footer/nav antigos). */
  social: {
    github: "https://github.com/RuiBarbosaJ",
    linkedin: "https://www.linkedin.com/in/rui-barbosa-295abb290/",
  },
  /** Cartão de perfil do hero (estilo LinkedIn, pedido do Rui). */
  profile: {
    /**
     * Linha logo abaixo do banner, ao lado/abaixo da foto ("Dev · AI Eng"). Partes em inglês
     * levam `lang: "en"` (o leitor de tela pronuncia em inglês — WCAG 3.1.2).
     */
    tagline: [{ text: "Dev" }, { text: "AI Eng", lang: "en" }] as ReadonlyArray<{ text: string; lang?: string }>,
    /** Logo abaixo da tagline: quem chega sem conhecer o Rui entende na 1ª tela o que pode contratar. */
    offer,
    /**
     * Foto redonda em /public, em cores (como no LinkedIn). Quadrada, rosto centralizado,
     * mín. 400×400 px. null = monograma (siteConfig.monogram) no lugar da foto.
     */
    photo: "/profile/photo.webp" as string | null,
  },
  /**
   * Link discreto no rodapé (arquivo em /public). null = oculto.
   * O PDF do currículo tem datas de cada emprego — o site mostra a trajetória sem datas
   * (src/data/journey.ts). Para reativar, gere uma versão sem datas e aponte aqui.
   */
  resume: null as string | null,
  /**
   * Menu: no máximo 3 itens (pedido do Rui), na ordem da página. O contato é o botão "Pedir orçamento",
   * ao lado. `section` = id da seção que acende o item.
   */
  nav: [
    { label: "Serviços", href: "#servicos", section: "servicos" },
    { label: "Projetos", href: "#projetos", section: "projetos" },
    { label: "Trajetória", href: "#trajetoria", section: "trajetoria" },
  ],
} as const;

export type SiteConfig = typeof siteConfig;
