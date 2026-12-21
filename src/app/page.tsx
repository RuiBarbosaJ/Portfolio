import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { ProjectsSection } from "@/components/projects/projects-section";
import { Contact } from "@/components/sections/contact";
import { Hero } from "@/components/sections/hero";
import { Marquee } from "@/components/sections/marquee";
import { Process } from "@/components/sections/process";
import { Services } from "@/components/sections/services";
import { Preloader } from "@/components/ui/preloader";
import { services } from "@/data/services";
import { siteConfig } from "@/data/site-config";

function structuredData() {
  const sameAs = [siteConfig.contact.instagram.url, siteConfig.social.github, siteConfig.social.linkedin];
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: siteConfig.title,
    url: siteConfig.url,
    image: `${siteConfig.url}/opengraph-image`,
    description: siteConfig.description,
    email: `mailto:${siteConfig.contact.email}`,
    telephone: `+${siteConfig.contact.whatsapp.number}`,
    areaServed: { "@type": "Country", name: "Brasil" },
    address: {
      "@type": "PostalAddress",
      addressLocality: siteConfig.location.city,
      addressRegion: siteConfig.location.state,
      addressCountry: siteConfig.location.country,
    },
    founder: { "@type": "Person", name: siteConfig.name, jobTitle: siteConfig.role, sameAs },
    sameAs,
    knowsLanguage: "pt-BR",
    makesOffer: services.map((service) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: service.title, description: service.description },
    })),
  };
}

export default function HomePage() {
  const jsonLd = JSON.stringify(structuredData()).replace(/</g, "\\u003c");

  return (
    <>
      <Preloader />
      <Header />
      <main id="conteudo" tabIndex={-1} className="focus:outline-none">
        <Hero />
        <Marquee />
        <Services />
        <ProjectsSection />
        <Process />
        <Contact />
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
    </>
  );
}
