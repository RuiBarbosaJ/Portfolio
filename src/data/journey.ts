/**
 * Trajetória (seção #trajetoria): experiência e formação do currículo do Rui.
 *
 * Regra (pedido do Rui): NADA de datas ou tempo de casa nas empresas. Cada passagem
 * mostra só o que ela somou — `gained` — e as tags do que foi usado.
 * A suíte de QA reprova a seção se aparecer algo com cara de data (ex.: 2025, 07/2026).
 */

/** Ícone do nó de cada item (mapeado para lucide-react no componente). */
export type JourneyItemIcon = "code" | "server" | "data" | "store" | "graduation" | "course";

export interface JourneyItem {
  /** Papel, projeto ou curso. */
  title: string;
  /** Linha mono abaixo do título (contexto, nunca data). */
  meta: string;
  /** O que essa passagem somou (1–2 frases curtas). */
  gained?: string;
  tags?: readonly string[];
  icon: JourneyItemIcon;
}

export interface JourneyGroup {
  /** Empresa, instituição ou agrupamento. */
  name: string;
  /** Letra do selo quadrado (sem logo colorido: paleta P&B). Ignorado se houver `markIcon`. */
  monogram?: string;
  markIcon?: "briefcase" | "book";
  /** Rótulo mono à direita (cidade, modalidade). */
  place?: string;
  /** Passagem em andamento (ponto aceso ao lado do rótulo). */
  current?: boolean;
  items: readonly JourneyItem[];
}

export const experience: readonly JourneyGroup[] = [
  {
    name: "Escal Contabilidade",
    monogram: "E",
    place: "Imperatriz, MA",
    current: true,
    items: [
      {
        title: "Desenvolvedor interno",
        meta: "Facilita SPED · automação fiscal",
        gained:
          "Requisitos levantados com a equipe contábil, dados fiscais processados só no navegador e uma auditoria que caiu de horas para segundos, validando 100% da base.",
        tags: ["Next.js", "TypeScript", "Web Workers", "GitHub Actions"],
        icon: "code",
      },
      {
        title: "Infraestrutura de TI e suporte",
        meta: "Redes, servidores e backup",
        gained:
          "Roteadores MikroTik, servidores locais e rotinas de backup: a parte que mantém os sistemas da operação no ar.",
        tags: ["MikroTik", "Redes", "Backup"],
        icon: "server",
      },
    ],
  },
  {
    name: "Kleimp",
    monogram: "K",
    place: "Freelance",
    items: [
      {
        title: "Desenvolvedor front-end",
        meta: "Plataforma Kleimp",
        gained:
          "Módulos administrativos integrados a APIs REST, gestão de usuários com permissões por funcionalidade e componentes reutilizáveis.",
        tags: ["React", "Next.js", "TypeScript", "shadcn/ui"],
        icon: "code",
      },
      {
        title: "Kleimomk",
        meta: "Desenvolvimento acelerado por IA",
        gained:
          "Arquitetura multi-tenant, acesso controlado por claims e auditoria de ações críticas, com IA na prototipação: desenvolvimento 50% mais rápido.",
        tags: ["Multi-tenant", "RBAC", "NextAuth.js", "LLMs"],
        icon: "code",
      },
    ],
  },
  {
    name: "Antes do código",
    markIcon: "briefcase",
    items: [
      {
        title: "Assistente administrativo",
        meta: "Impetus Consultoria · Casa Térmica",
        gained:
          "Na Impetus, cuidava de um processo administrativo inteiro e complexo, com conferência bancária, além da análise de dados para a gestão: uma rotina caiu de 1h20 para 45 minutos por ciclo. Na Casa Térmica, RH e cotações.",
        tags: ["Conferência bancária", "Análise de dados", "Excel", "Processos"],
        icon: "data",
      },
      {
        title: "Caixa e atendimento",
        meta: "Comércio Viana · Bisteca na Brasa",
        gained:
          "Atendimento ao cliente e rotina financeira do balcão — daí vem o costume de entender a operação de quem vai usar o sistema.",
        tags: ["Atendimento", "Rotina financeira"],
        icon: "store",
      },
    ],
  },
];

export const education: readonly JourneyGroup[] = [
  {
    name: "Facimp Wyden",
    monogram: "F",
    place: "Imperatriz, MA",
    current: true,
    items: [
      {
        title: "Análise e Desenvolvimento de Sistemas",
        meta: "Tecnólogo · cursando",
        icon: "graduation",
      },
    ],
  },
  {
    name: "Cursos livres",
    markIcon: "book",
    items: [
      {
        title: "React JS com TypeScript do zero ao avançado",
        meta: "Udemy",
        icon: "course",
      },
      {
        title: "Formação Desenvolvedor Full Stack",
        meta: "EBAC",
        icon: "course",
      },
      {
        title: "HTML5 e CSS3 · módulos 1 a 3",
        meta: "Curso em Vídeo · 120 h",
        icon: "course",
      },
      {
        title: "Lógica de programação e estruturas de dados",
        meta: "Fundação Bradesco · Python",
        icon: "course",
      },
    ],
  },
];
