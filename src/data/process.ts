export interface ProcessStep {
  index: string;
  title: string;
  description: string;
  output: string;
}

export const processSteps: readonly ProcessStep[] = [
  {
    index: "01",
    title: "Diagnóstico",
    description:
      "Entendo o negócio, o público e o objetivo comercial do projeto. Saímos com escopo, prazo e investimento definidos.",
    output: "Escopo + cronograma",
  },
  {
    index: "02",
    title: "Direção Visual",
    description:
      "Defino a linguagem visual e a estrutura de cada página. Você aprova o layout antes de qualquer linha de código.",
    output: "Layout aprovado",
  },
  {
    index: "03",
    title: "Engenharia & Motion",
    description:
      "Desenvolvimento com código limpo, animações fluidas e performance testada no celular e no desktop.",
    output: "Versão de homologação",
  },
  {
    index: "04",
    title: "Lançamento",
    description:
      "Publicação, domínio, SEO técnico e métricas configuradas. O projeto entra no ar pronto para receber clientes.",
    output: "Projeto no ar",
  },
];
