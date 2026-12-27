/**
 * Vitrine de projetos.
 *
 * CAPAS: `coverImage` aponta para o print em /public/projects/ (16:10, 1600×1000, .webp), gerado por
 * `npm run covers`. Com `coverImage: null`, o <ProjectCover /> desenha uma capa procedural P&B
 * (motivo definido em `cover.motif`). Passo a passo: README.md → "Capas dos projetos".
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

export interface GalleryImage {
  /** Caminho em /public. */
  src: string;
  alt: string;
  width: number;
  height: number;
}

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
  /** Vazia enquanto a tecnologia não estiver definida: o bloco some do cartão e do case. */
  stack: readonly string[];
  /** Serviços pré-selecionados no configurador ao clicar "Quero um projeto assim". */
  relatedServices: readonly ServiceId[];
  /** URL pública do projeto. `null` → exibe "Pedir demonstração" (WhatsApp). */
  link: string | null;
  /** Ainda não está no ar: no lugar do link/demonstração aparece "Em construção". */
  inDevelopment?: boolean;
  /** Caminho em /public (ex.: "/projects/lk-stored.webp") ou null para capa procedural. */
  coverImage: string | null;
  coverAlt: string;
  /** Peças mostradas dentro do case, uma embaixo da outra, agrupadas por cliente ou por tela. */
  gallery?: ReadonlyArray<{ title: string; images: readonly GalleryImage[] }>;
  /** Troca o "Pedir demonstração" quando não há o que demonstrar (ex.: peças de design). */
  ask?: { label: string; message: string };
  cover: {
    motif: CoverMotif;
    /** Código técnico exibido na capa procedural. */
    code: string;
  };
}

/** Imagem de galeria em public/projects/ (1280 px de largura, .webp). */
function galleryImage(file: string, height: number, alt: string): GalleryImage {
  return { src: `/projects/${file}.webp`, alt, width: 1280, height };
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
    coverImage: "/projects/lk-stored.webp",
    coverAlt: "Loja online LK Stored: coleção masculina no computador e página de produto no celular",
    cover: { motif: "storefront", code: "LKS—01" },
  },
  {
    slug: "jm-style",
    title: "JM Style",
    category: "E-commerce Sob Medida",
    filters: ["sites"],
    summary:
      "Loja online de roupas masculinas com visual próprio em preto e branco, pedido montado direto no WhatsApp e painel para o dono cuidar de peças, pedidos e estoque.",
    impact: "Dá à marca um endereço próprio, com a cara dela.",
    challenge:
      "Dar à loja um endereço próprio na internet, com identidade própria e compra fácil pelo celular.",
    solution:
      "Loja sob medida com capa e banners exclusivos, sacola que vira pedido pronto no WhatsApp e painel administrativo de peças, pedidos e estoque.",
    result: "Loja no ar em domínio próprio, com painel para o dono cuidar do catálogo.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Node.js", "PostgreSQL"],
    relatedServices: ["ecommerce"],
    link: "https://www.jmstylee.com.br",
    coverImage: "/projects/jm-style.webp",
    coverAlt: "Loja online JM Style: página inicial no computador e no celular",
    cover: { motif: "storefront", code: "JMS—02" },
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
    coverImage: "/projects/facilita-sped.webp",
    coverAlt: "Facilita SPED: tabelas oficiais de alíquota zero no computador e no celular",
    cover: { motif: "ledger", code: "FSP—03" },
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
    cover: { motif: "orbit", code: "BPR—04" },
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
    coverImage: "/projects/auxiliador-fiscal.webp",
    coverAlt: "Auxiliador Fiscal: conferência das notas com ajuste no computador e página inicial no celular",
    cover: { motif: "pipeline", code: "AXF—05" },
  },
  {
    slug: "banners-lojas",
    title: "Banners para Lojas",
    category: "Design & Direção de Arte",
    filters: ["design-ai"],
    summary:
      "Banners de coleção criados para duas lojas de roupas, LK Stored e JM Style: um sistema visual para cada marca, com recorte das peças, letreiro e composição próprios.",
    impact: "Cada categoria da loja ganha uma entrada com a cara da marca.",
    challenge:
      "Transformar fotos simples das peças em banners com cara de campanha, sem que uma loja ficasse parecida com a outra.",
    solution:
      "Peças recortadas do fundo original e um sistema por marca: pinceladas e letra manuscrita na LK Stored; nome gigante em contorno e corte diagonal na JM Style.",
    result: "Banners no ar nas duas lojas, adaptados para computador e celular.",
    stack: ["Direção de arte", "Tratamento de imagem", "Tipografia", "CSS"],
    relatedServices: ["branding"],
    link: null,
    ask: {
      label: "Quero banners assim",
      message: "Olá, Rui! Vi os *banners para lojas* no seu site e quero banners para a minha marca.",
    },
    coverImage: "/projects/banners-lojas.webp",
    coverAlt: "Mosaico de banners criados para as lojas LK Stored e JM Style",
    gallery: [
      {
        title: "LK Stored",
        images: [
          galleryImage("banners/lk-drop", 673, "Banner Drop novo na LK Stored, com camiseta, boné, bermuda e tênis"),
          galleryImage("banners/lk-camisas", 365, "Banner Coleção Camisas da LK Stored"),
          galleryImage("banners/lk-calcas", 365, "Banner Coleção Calças da LK Stored"),
          galleryImage("banners/lk-bermudas", 365, "Banner Coleção Bermudas da LK Stored"),
          galleryImage("banners/lk-calcados", 365, "Banner Coleção Calçados da LK Stored"),
          galleryImage("banners/lk-acessorios", 365, "Banner Coleção Acessórios da LK Stored"),
        ],
      },
      {
        title: "JM Style",
        images: [
          galleryImage("banners/jm-camisetas", 452, "Banner Camisetas da JM Style"),
          galleryImage("banners/jm-polos", 452, "Banner Polos da JM Style"),
          galleryImage("banners/jm-bermudas", 452, "Banner Bermudas da JM Style"),
          galleryImage("banners/jm-calcas", 452, "Banner Calças da JM Style"),
          galleryImage("banners/jm-jaquetas", 452, "Banner Jaquetas da JM Style"),
          galleryImage("banners/jm-calcados", 452, "Banner Calçados da JM Style"),
        ],
      },
    ],
    cover: { motif: "storefront", code: "BNR—06" },
  },
  {
    // A loja não é identificada (pedido do Rui): sem nome, logo, contato ou cidade, nem aqui nem nas imagens.
    slug: "redesign-loja",
    title: "Redesign de Loja",
    category: "Reconstrução de Design",
    filters: ["sites", "design-ai"],
    summary:
      "Reconstrução do design de uma loja online de vestidos que já existia: nova página inicial e nova página de produto, para computador e celular.",
    impact: "A mesma loja, com uma vitrine à altura das peças.",
    challenge:
      "Renovar o visual de uma loja que já vendia pela internet, aproveitando as fotos e o catálogo que ela já tinha.",
    solution:
      "Peças em destaque desde a primeira tela, busca pela cor da festa, passo a passo do sob medida e página de produto com as medidas à vista.",
    result:
      "Novo design completo, da página inicial à página de produto, em computador e celular. A marca foi trocada por um nome genérico para preservar a loja.",
    stack: ["UI/UX", "Direção de arte", "Design responsivo"],
    relatedServices: ["uiux", "ecommerce"],
    link: null,
    ask: {
      label: "Quero um redesign",
      message: "Olá, Rui! Vi o *redesign de loja* no seu site e quero renovar o design da minha.",
    },
    coverImage: "/projects/redesign-loja.webp",
    coverAlt: "Novo design de uma loja de vestidos de festa: página inicial no computador e no celular",
    gallery: [
      {
        title: "Computador",
        images: [
          galleryImage("redesign/inicio", 720, "Página inicial com três vestidos de festa em destaque"),
          galleryImage("redesign/cores-e-destaques", 824, "Escolha do vestido pela cor da festa e peças em destaque"),
          galleryImage("redesign/sob-medida", 602, "Seção que explica o vestido sob medida em três passos"),
          galleryImage("redesign/produto", 1252, "Página de um vestido azul bordado, com preço, tamanho e medidas"),
        ],
      },
      {
        title: "Celular",
        images: [galleryImage("redesign/celular", 1140, "Página inicial e página de produto no celular")],
      },
    ],
    cover: { motif: "storefront", code: "RDL—07" },
  },
  {
    slug: "gestor-astra",
    title: "Gestor Astra",
    category: "Gestão & Atendimento Web",
    filters: ["systems"],
    summary:
      "Sistema web de administração e atendimento para restaurantes, lanchonetes, adegas e depósitos.",
    impact: "Administração e atendimento do negócio no mesmo sistema.",
    challenge:
      "Quem vende comida e bebida precisa atender rápido e, ao mesmo tempo, manter a administração do negócio em ordem.",
    solution: "Um sistema web que reúne a administração e o atendimento em um só lugar.",
    result: "Projeto em construção. O resultado entra aqui quando o sistema estiver no ar.",
    stack: [],
    relatedServices: ["systems"],
    link: null,
    inDevelopment: true,
    coverImage: "/projects/gestor-astra.webp",
    coverAlt: "Ícone do Gestor Astra: letra G branca com um A escuro e uma estrela, sobre fundo laranja",
    cover: { motif: "pipeline", code: "GAS—08" },
  },
  {
    slug: "ac",
    title: "AC",
    category: "Loja de Roupas",
    filters: ["sites"],
    summary:
      "Loja online de roupas em construção: catálogo pensado para o celular, pedido pelo WhatsApp e painel para cuidar de produtos e estoque.",
    impact: "Leva a loja de roupas para um endereço próprio na internet.",
    challenge: "Dar à loja um endereço próprio, com as peças organizadas e fáceis de encontrar pelo celular.",
    solution: "Loja sob medida com catálogo, pedido pelo WhatsApp e painel administrativo de produtos e estoque.",
    result: "Projeto em construção. O resultado entra aqui quando a loja estiver no ar.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Node.js", "PostgreSQL"],
    relatedServices: ["ecommerce"],
    link: null,
    inDevelopment: true,
    coverImage: null,
    coverAlt: "Loja de roupas AC",
    cover: { motif: "storefront", code: "ACL—09" },
  },
];
