/**
 * Ferramentas da faixa logo abaixo do hero (ícone + nome).
 * Fonte: "Competências técnicas" do currículo do Rui (+ as IAs que ele usa no dia a dia).
 *
 * `icon` = id do <symbol> em public/icons/tools.svg (slug do Simple Icons).
 * Para incluir uma ferramenta: copie o <path> do ícone no simpleicons.org para um
 * novo <symbol> nesse arquivo e acrescente o item aqui. Para tirar, basta apagar a linha.
 */
export interface Tool {
  name: string;
  icon: string;
}

export const tools: readonly Tool[] = [
  { name: "Next.js", icon: "nextdotjs" },
  { name: "React", icon: "react" },
  { name: "TypeScript", icon: "typescript" },
  { name: "JavaScript", icon: "javascript" },
  { name: "Tailwind CSS", icon: "tailwindcss" },
  { name: "shadcn/ui", icon: "shadcnui" },
  { name: "TanStack Query", icon: "tanstack" },
  { name: "Supabase", icon: "supabase" },
  { name: "Firebase", icon: "firebase" },
  { name: "Docker", icon: "docker" },
  { name: "Vercel", icon: "vercel" },
  { name: "Git", icon: "git" },
  { name: "GitHub", icon: "github" },
  { name: "Claude", icon: "claude" },
  { name: "Gemini", icon: "googlegemini" },
];
