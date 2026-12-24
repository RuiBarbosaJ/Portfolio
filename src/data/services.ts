import {
  Bot,
  LayoutDashboard,
  MonitorSmartphone,
  PenTool,
  Shapes,
  ShoppingBag,
  type LucideIcon,
} from "lucide-react";
import type { GoalId } from "@/data/briefing-options";

export type ServiceId =
  | "sites"
  | "ecommerce"
  | "systems"
  | "uiux"
  | "branding"
  | "automation";

/**
 * Dica de layout para o grid bento (a seção decide as classes):
 * - flagship: card principal em largura total
 * - wide: ocupa 2/3 da linha no desktop
 * - regular: 1/3 da linha no desktop
 */
export type ServiceSize = "flagship" | "wide" | "regular";

export interface Service {
  id: ServiceId;
  title: string;
  /** Nome curto usado nos chips do configurador e no briefing. */
  shortTitle: string;
  description: string;
  deliverables: readonly string[];
  icon: LucideIcon;
  size: ServiceSize;
  /** Mensagem pré-preenchida do botão de WhatsApp deste serviço. */
  whatsappMessage: string;
  /**
   * Objetivo que este serviço já responde: o passo 2 do configurador vem marcado. Sem valor quando a
   * pergunta continua valendo (um site pode ser novo ou redesign).
   */
  goal?: GoalId;
}

export const services: readonly Service[] = [
  {
    id: "sites",
    title: "Criação de Sites & Landing Pages Sob Medida",
    shortTitle: "Site / Landing page",
    description:
      "Design exclusivo, animações fluidas e carregamento instantâneo para posicionar sua marca e gerar clientes.",
    deliverables: [
      "Layout exclusivo, sem template",
      "Animações fluidas e leves",
      "SEO técnico e carregamento rápido",
      "Integração com WhatsApp e métricas",
    ],
    icon: MonitorSmartphone,
    size: "flagship",
    whatsappMessage:
      "Olá, Rui! Vim pelo seu site e quero um *site / landing page sob medida*. Podemos conversar?",
  },
  {
    id: "ecommerce",
    title: "Lojas Online (E-commerce Sob Medida)",
    shortTitle: "Loja online",
    description:
      "Vitrine rápida no celular, checkout direto (WhatsApp ou gateway) e painel próprio de estoque e vendas.",
    deliverables: ["Catálogo e checkout", "Painel de estoque", "WhatsApp ou gateway"],
    icon: ShoppingBag,
    size: "wide",
    whatsappMessage:
      "Olá, Rui! Vim pelo seu site e quero uma *loja online sob medida*. Podemos conversar?",
    goal: "loja-online",
  },
  {
    id: "systems",
    title: "Sistemas Web & SaaS",
    shortTitle: "Sistema / SaaS",
    description:
      "Plataformas internas, dashboards e automações sob demanda para substituir planilhas e processos travados.",
    deliverables: ["Dashboards", "Multiusuário", "Integrações via API"],
    icon: LayoutDashboard,
    size: "regular",
    whatsappMessage:
      "Olá, Rui! Vim pelo seu site e preciso de um *sistema web / SaaS sob medida*. Podemos conversar?",
    goal: "sistema-saas",
  },
  {
    id: "uiux",
    title: "UI/UX Design",
    shortTitle: "UI/UX design",
    description:
      "Interfaces minimalistas, claras e projetadas para aumentar conversão e retenção.",
    deliverables: ["Wireframes", "Protótipo navegável", "Design system"],
    icon: PenTool,
    size: "regular",
    whatsappMessage:
      "Olá, Rui! Vim pelo seu site e quero um projeto de *UI/UX design*. Podemos conversar?",
  },
  {
    id: "branding",
    title: "Identidade Visual & Direção Digital",
    shortTitle: "Identidade visual",
    description:
      "Sistema visual coeso para sua marca transmitir autoridade em qualquer ponto de contato.",
    deliverables: ["Logo e tipografia", "Paleta e grid", "Guia de marca"],
    icon: Shapes,
    size: "regular",
    whatsappMessage:
      "Olá, Rui! Vim pelo seu site e quero trabalhar a *identidade visual* da minha marca. Podemos conversar?",
    goal: "design-ia",
  },
  {
    id: "automation",
    title: "Automações & Engenharia com IA",
    shortTitle: "Automação com IA",
    description:
      "Fluxos inteligentes, atendimento automatizado no WhatsApp e integrações sob medida.",
    deliverables: ["Bots de WhatsApp", "Fluxos automáticos", "Integrações com IA"],
    icon: Bot,
    size: "regular",
    whatsappMessage:
      "Olá, Rui! Vim pelo seu site e quero *automatizar processos com IA*. Podemos conversar?",
    goal: "design-ia",
  },
];

export const serviceIds = services.map((service) => service.id) as readonly ServiceId[];

export function getService(id: ServiceId): Service | undefined {
  return services.find((service) => service.id === id);
}
