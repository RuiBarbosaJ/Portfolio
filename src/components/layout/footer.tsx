import { ArrowUpRight } from "lucide-react";
import { ButtonLabel } from "@/components/ui/button-label";
import { LocalTime } from "@/components/ui/local-time";
import { Magnetic } from "@/components/ui/magnetic";
import { Reveal } from "@/components/ui/reveal";
import { siteConfig } from "@/data/site-config";
import { whatsappUrl } from "@/lib/whatsapp";
import { NewTabHint } from "@/components/ui/new-tab-hint";

interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

const contactLinks: FooterLink[] = [
  { label: "WhatsApp", href: whatsappUrl(), external: true },
  { label: "Instagram", href: siteConfig.contact.instagram.url, external: true },
  { label: "E-mail", href: `mailto:${siteConfig.contact.email}` },
];

const profileLinks: FooterLink[] = [
  { label: "GitHub", href: siteConfig.social.github, external: true },
  { label: "LinkedIn", href: siteConfig.social.linkedin, external: true },
  ...(siteConfig.resume ? [{ label: "Currículo (PDF)", href: siteConfig.resume, external: true }] : []),
];

function LinkColumn({ title, links }: { title: string; links: FooterLink[] }) {
  return (
    <div>
      <p className="label-mono text-subtle">{title}</p>
      <ul className="mt-5 grid gap-1">
        {links.map((link) => (
          <li key={link.label}>
            <a
              href={link.href}
              {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="group inline-flex min-h-11 items-center gap-1.5 text-[0.95rem] text-muted transition-colors duration-300 hover:text-fg"
            >
              {link.label}
              {link.external ? <NewTabHint /> : null}
              {link.external ? (
                <ArrowUpRight
                  size={14}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="opacity-50 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                />
              ) : null}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer id="rodape" className="relative overflow-hidden border-t border-line">
      <div className="container-x grid gap-14 pb-12 pt-12 md:pt-16 lg:grid-cols-12 lg:pt-28">
        {/* Só no computador: no celular o formulário e os contatos acabaram de passar, logo acima. */}
        <Reveal className="hidden lg:col-span-6 lg:block">
          <p className="label-mono text-subtle">Próximo passo</p>
          <h2 className="text-display mt-5 max-w-[14ch] text-[clamp(2rem,1.2rem+3vw,3.5rem)]">
            Tem um projeto em mente?
          </h2>
          <div className="mt-8 flex flex-wrap gap-3">
            <Magnetic>
              <a href="#orcamento" data-cursor="ORÇAMENTO" className="btn btn-primary btn-lg">
                <ButtonLabel>Pedir orçamento</ButtonLabel>
              </a>
            </Magnetic>
            <a
              href={whatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost btn-lg"
            >
              <ButtonLabel>{siteConfig.contact.whatsapp.display}</ButtonLabel>
              <NewTabHint />
            </a>
          </div>
        </Reveal>

        {/* 2 colunas no celular; com a fonte ampliada elas viram 1 em vez de vazar da tela */}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(6.5rem,1fr))] gap-10 sm:grid-cols-3 lg:col-span-6">
          <nav aria-label="Rodapé">
            <p className="label-mono text-subtle">Navegação</p>
            <ul className="mt-5 grid gap-1">
              {siteConfig.nav.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="inline-flex min-h-11 items-center text-[0.95rem] text-muted transition-colors duration-300 hover:text-fg"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <LinkColumn title="Contato" links={contactLinks} />
          <LinkColumn title="Perfil" links={profileLinks} />
        </div>
      </div>

      <div className="@container container-x" aria-hidden="true">
        <p className="text-display metal-text select-none whitespace-nowrap pb-[0.06em] text-center text-[9cqi] font-extrabold leading-[0.82]">
          {siteConfig.signature}
        </p>
      </div>

      <div className="container-x flex flex-col gap-x-8 gap-y-3 border-t border-line py-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <p className="label-mono text-subtle">
          © {year} {siteConfig.name} — Projetado e desenvolvido por mim
        </p>
        <p className="label-mono text-subtle">
          {siteConfig.location.label}{" "}
          <span aria-hidden="true" className="mx-1">
            ·
          </span>{" "}
          <span className="whitespace-nowrap">
            <LocalTime /> BRT
          </span>
        </p>
        <a
          href="#top"
          className="label-mono inline-flex min-h-11 items-center text-muted transition-colors duration-300 hover:text-fg"
        >
          Voltar ao topo ↑
        </a>
      </div>
    </footer>
  );
}
