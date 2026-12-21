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

export const siteConfig = {
  name: "Rui Barbosa",
  signature: "RUI BARBOSA",
  monogram: "RB",
  role: "Desenvolvedor web & criador de produtos digitais",
  url: siteUrl,
  locale: "pt-BR",
  title: "Rui Barbosa — Sites, lojas online e sistemas sob medida",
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
  /**
   * Link discreto no rodapé (arquivo em /public). null = oculto.
   * O PDF da v1 lista empregos CLT — proibido no site. Para reativar, gere uma versão
   * só com freelas/projetos, salve em /public e aponte aqui (ex.: "/curriculo-rui-barbosa.pdf").
   */
  resume: null as string | null,
  nav: [
    { label: "Projetos", href: "#projetos" },
    { label: "Serviços", href: "#servicos" },
    { label: "Processo", href: "#processo" },
    { label: "Contato", href: "#orcamento" },
  ],
} as const;

export type SiteConfig = typeof siteConfig;
