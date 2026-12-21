/**
 * Vitrine de projetos.
 *
 * CAPAS: todos começam com `coverImage: null` → o <ProjectCover /> gera uma
 * capa procedural P&B única (motivo definido em `cover.motif`).
 * Para ativar o print real, salve o arquivo em /public/projects/ (16:10,
 * 1600×1000, .webp ou .png) e troque `coverImage: null` pelo caminho, ex.:
 *   coverImage: "/projects/lk-stored.webp"
 * Nomes exatos e passo a passo: README.md → "Capas dos projetos".
 */

import type { ServiceId } from "@/data/services";

export type ProjectFilter = "sites" | "systems" | "design-ai";

export const projectFilters: ReadonlyArray<{
  id: "all" | ProjectFilter;
  label: string;
}> = [
  { id: "all", label: "Todos" },
  { id: "sites", label: "Sites & Lojas" },
  { id: "systems", label: "Sistemas & SaaS" },
  { id: "design-ai", label: "Design & IA" },
];

/** Motivos geométricos das capas procedurais (um por projeto). */
export type CoverMotif = "storefront" | "ledger" | "orbit" | "pipeline";

export interface Project {
  slug: string;
  title: string;
  category: string;
  filters: readonly ProjectFilter[];
  summary: string;
  impact: string;
  challenge: string;
  solution: string;
  result: string;
  stack: readonly string[];
  /** Serviços pré-selecionados no configurador ao clicar "Quero um projeto assim". */
  relatedServices: readonly ServiceId[];
  /** URL pública do projeto. `null` → exibe "Solicitar demonstração" (WhatsApp). */
  link: string | null;
  /** Caminho em /public (ex.: "/projects/lk-stored.webp") ou null para capa procedural. */
  coverImage: string | null;
  coverAlt: string;
  cover: {
    motif: CoverMotif;
    /** Código técnico exibido na capa procedural. */
    code: string;
  };
}

export const projects: readonly Project[] = [
  {
    slug: "lk-stored",
    title: "LK Stored",
    category: "E-commerce Sob Medida",
    filters: ["sites"],
    summary:
      "Loja online própria de moda focada em compra rápida no celular, checkout integrado ao WhatsApp e painel administrativo completo de produtos, estoque e vendas.",
    impact:
      "Substitui vendas manuais no Direct por uma operação centralizada e sem atrito.",
    challenge:
      "As vendas aconteciam manualmente pelo Direct do Instagram, sem catálogo organizado nem controle centralizado de estoque e pedidos.",
    solution:
      "Loja própria pensada primeiro para o celular, com checkout integrado ao WhatsApp e painel administrativo para produtos, estoque e vendas.",
    result:
      "Operação de vendas centralizada e sem atrito, no lugar do atendimento manual no Direct.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Node.js", "PostgreSQL"],
    relatedServices: ["ecommerce"],
    link: "https://luckystored.com.br",
    coverImage: null,
    coverAlt: "Página inicial da loja online LK Stored",
    cover: { motif: "storefront", code: "LKS—01" },
  },
  {
    slug: "facilita-sped",
    title: "Facilita SPED",
    category: "Sistema Web & Auditoria",
    filters: ["systems"],
    summary:
      "Plataforma web para auditoria fiscal SPED com sincronização diária automatizada das tabelas da Receita Federal e validação instantânea direto no navegador.",
    impact:
      "Reduz auditorias manuais de horas para segundos mantendo privacidade total dos dados.",
    challenge:
      "Auditorias de arquivos SPED feitas à mão, lentas e dependentes de tabelas da Receita Federal sempre atualizadas.",
    solution:
      "Plataforma web com sincronização diária automatizada das tabelas oficiais (GitHub Actions) e validação instantânea direto no navegador.",
    result:
      "Auditorias que levavam horas passam a levar segundos, com privacidade total dos dados.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "GitHub Actions"],
    relatedServices: ["systems"],
    link: "https://facilita-sped.vercel.app",
    coverImage: null,
    coverAlt: "Painel de auditoria do Facilita SPED",
    cover: { motif: "ledger", code: "FSP—02" },
  },
  {
    slug: "barberpro",
    title: "BarberPRO",
    category: "SaaS & Automação IA",
    filters: ["systems", "design-ai"],
    summary:
      "Sistema SaaS multi-tenant para barbearias unindo gestão de agenda e serviços a um bot de agendamento automático 24h via WhatsApp.",
    impact:
      "Elimina atendimento manual repetitivo e organiza horários em tempo real.",
    challenge:
      "Barbearias perdendo tempo com agendamentos manuais no WhatsApp e horários difíceis de organizar.",
    solution:
      "SaaS multi-tenant com gestão de agenda e serviços, integrado a um bot que agenda automaticamente 24h pelo WhatsApp (Evolution API).",
    result:
      "Fim do atendimento manual repetitivo e agenda organizada em tempo real.",
    stack: ["Next.js", "Python", "Evolution API", "Supabase"],
    relatedServices: ["systems", "automation"],
    link: null,
    coverImage: null,
    coverAlt: "Agenda e bot de agendamento do BarberPRO",
    cover: { motif: "orbit", code: "BPR—03" },
  },
  {
    slug: "auxiliador-fiscal",
    title: "Auxiliador Fiscal",
    category: "Sistema Web & Automação",
    filters: ["systems"],
    summary:
      "Aplicação web conectada a API dedicada para automatizar rotinas fiscais repetitivas, com esteira de testes automatizados e empacotamento para operação diária.",
    impact:
      "Corta trabalho operacional braçal e padroniza entregas da equipe.",
    challenge:
      "Rotinas fiscais repetitivas executadas manualmente pela equipe, com retrabalho e entregas sem padrão.",
    solution:
      "Aplicação web conectada a uma API dedicada (FastAPI), com esteira de testes automatizados e empacotamento para a operação diária.",
    result:
      "Menos trabalho operacional braçal e entregas padronizadas em toda a equipe.",
    stack: ["Next.js", "TypeScript", "FastAPI", "CI/CD"],
    relatedServices: ["systems", "automation"],
    link: "https://auxiliador-fiscal.vercel.app/",
    coverImage: null,
    coverAlt: "Interface do Auxiliador Fiscal",
    cover: { motif: "pipeline", code: "AXF—04" },
  },
];
