import type { GoalId } from "@/data/briefing-options";

export type ServiceId =
  | "sites"
  | "ecommerce"
  | "systems"
  | "uiux"
  | "branding"
  | "automation";

export interface Service {
  id: ServiceId;
  title: string;
  /** Nome curto usado nos chips do configurador e no briefing. */
  shortTitle: string;
  /** O problema na voz do cliente: é por ela que ele se reconhece na lista. Sem aspas (a seção põe). */
  quote: string;
  description: string;
  /** O que o cliente recebe, em palavras dele (sem termo técnico) e em até ~35 letras: uma linha cada. */
  deliverables: readonly string[];
  /**
   * Exemplo escrito do "Na prática", só para o serviço que ainda não tem case. Os outros listam sozinhos
   * os projetos prontos que têm este serviço em `relatedServices` (projects.ts).
   */
  example?: string;
  /** Mensagem pré-preenchida do botão de WhatsApp deste serviço. */
  whatsappMessage: string;
  /**
   * Objetivo que este serviço já responde: o passo 2 do configurador vem marcado. Sem valor quando a
   * pergunta continua valendo (um site pode ser novo ou redesign).
   */
  goal?: GoalId;
}

/** A ordem é a da lista: o 1º é o serviço principal e já vem aberto. */
export const services: readonly Service[] = [
  {
    id: "sites",
    title: "Criação de Sites & Landing Pages",
    shortTitle: "Site / Landing page",
    quote: "Minha empresa só tem Instagram.",
    description:
      "Design exclusivo, animações fluidas e carregamento instantâneo para posicionar sua marca e gerar clientes.",
    deliverables: [
      "Layout exclusivo, sem template",
      "Rápido e pronto para o Google",
      "Animações fluidas e leves",
      "Botão de WhatsApp e métricas",
    ],
    example: "este site, do desenho ao código.",
    whatsappMessage:
      "Olá, Rui! Vim pelo seu site e quero um *site / landing page sob medida*. Podemos conversar?",
  },
  {
    id: "ecommerce",
    title: "Lojas Online",
    shortTitle: "Loja online",
    quote: "Vendo pelo Direct e perco pedido.",
    description:
      "Vitrine rápida no celular, checkout direto (WhatsApp ou gateway) e painel próprio de estoque e vendas.",
    deliverables: [
      "WhatsApp ou pagamento no site",
      "Você cadastra peças, preços e fotos",
      "Banners com a cara da sua marca",
    ],
    whatsappMessage:
      "Olá, Rui! Vim pelo seu site e quero uma *loja online sob medida*. Podemos conversar?",
    goal: "loja-online",
  },
  {
    id: "systems",
    title: "Sistemas Web & SaaS",
    shortTitle: "Sistema / SaaS",
    quote: "Controlo tudo na planilha.",
    description:
      "Plataformas internas, dashboards e automações sob demanda para substituir planilhas e processos travados.",
    deliverables: [
      "Painel com os números do negócio",
      "Acesso para cada pessoa da equipe",
      "Ligado aos sistemas que você já usa",
    ],
    whatsappMessage:
      "Olá, Rui! Vim pelo seu site e preciso de um *sistema web / SaaS sob medida*. Podemos conversar?",
    goal: "sistema-saas",
  },
  {
    id: "uiux",
    title: "UI/UX Design",
    shortTitle: "UI/UX design",
    quote: "Meu site parou no tempo.",
    description:
      "Interfaces minimalistas, claras e projetadas para aumentar conversão e retenção.",
    deliverables: [
      "Protótipo clicável antes do código",
      "Telas para computador e celular",
      "Padrão para as próximas telas",
    ],
    whatsappMessage:
      "Olá, Rui! Vim pelo seu site e quero um projeto de *UI/UX design*. Podemos conversar?",
  },
  {
    id: "branding",
    title: "Identidade Visual",
    shortTitle: "Identidade visual",
    quote: "Cada post parece de uma marca diferente.",
    description:
      "Sistema visual coeso para sua marca transmitir autoridade em qualquer ponto de contato.",
    deliverables: [
      "Logo, letras e cores",
      "Guia para usar a marca sem errar",
      "Banners e peças para a sua loja",
    ],
    whatsappMessage:
      "Olá, Rui! Vim pelo seu site e quero trabalhar a *identidade visual* da minha marca. Podemos conversar?",
    goal: "design-ia",
  },
  {
    id: "automation",
    title: "Automações com IA",
    shortTitle: "Automação com IA",
    quote: "Respondo a mesma pergunta o dia todo.",
    description:
      "Fluxos inteligentes, atendimento automatizado no WhatsApp e integrações sob medida.",
    deliverables: [
      "Agendamento 24h pelo WhatsApp",
      "Respostas automáticas com IA",
      "Tarefas repetidas feitas sozinhas",
    ],
    whatsappMessage:
      "Olá, Rui! Vim pelo seu site e quero *automatizar processos com IA*. Podemos conversar?",
    goal: "design-ia",
  },
];

export const serviceIds = services.map((service) => service.id) as readonly ServiceId[];

export function getService(id: ServiceId): Service | undefined {
  return services.find((service) => service.id === id);
}
