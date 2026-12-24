import type { ComponentType, CSSProperties } from "react";
import { GitHubIcon, InstagramIcon, LinkedInIcon } from "@/components/icons/brand-icons";
import { NewTabHint } from "@/components/ui/new-tab-hint";
import { siteConfig } from "@/data/site-config";
import { cn } from "@/lib/cn";

interface Network {
  label: string;
  /** Etiqueta da mira do cursor (≤ 12 caracteres). */
  cursor: string;
  href: string;
  Icon: ComponentType<{ size?: number }>;
}

const NETWORKS: readonly Network[] = [
  { label: "GitHub", cursor: "GITHUB", href: siteConfig.social.github, Icon: GitHubIcon },
  { label: "LinkedIn", cursor: "LINKEDIN", href: siteConfig.social.linkedin, Icon: LinkedInIcon },
  { label: "Instagram", cursor: "INSTAGRAM", href: siteConfig.contact.instagram.url, Icon: InstagramIcon },
];

/**
 * Ícones das redes no cartão de perfil do hero (o WhatsApp é o botão "Enviar mensagem").
 * Círculos por pedido do Rui (ver a skill de arte).
 */
export function HeroSocial({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <ul aria-label="Redes sociais" className={cn("flex flex-wrap gap-2 @[32rem]/profile:gap-3", className)} style={style}>
      {NETWORKS.map(({ label, cursor, href, Icon }) => (
        <li key={label}>
          <a href={href} target="_blank" rel="noopener noreferrer" data-cursor={cursor} className="social-key">
            <Icon size={18} />
            <span className="sr-only">{label}</span>
            <NewTabHint />
          </a>
        </li>
      ))}
    </ul>
  );
}
