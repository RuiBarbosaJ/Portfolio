import Image from "next/image";
import { Fragment, type CSSProperties } from "react";
import { preload } from "react-dom";
import banner from "@/assets/profile/banner.webp";
import { HeroSocial } from "@/components/sections/hero-social";
import { BannerOrb } from "@/components/three/banner-orb";
import { NewTabHint } from "@/components/ui/new-tab-hint";
import { siteConfig } from "@/data/site-config";
import { whatsappUrl } from "@/lib/whatsapp";

/**
 * Nome em vidro (no estilo "Liquid Glass" do iOS 26). O h1 recorta o próprio banner no
 * desenho das letras (background-clip: text) e este filtro transforma o recorte em vidro:
 *  1. lente: o alfa da letra, encolhido e suavizado, vira um relevo; a inclinação dele desloca
 *     o banner perto das bordas (refração) e o miolo continua fiel ao fundo;
 *  2. luz: a mesma inclinação acende as bordas viradas para cima/esquerda (volume);
 *  3. aro fino, mais forte do lado da luz;
 *  4. halo escuro e suave por fora da letra: separa o vidro das faixas claras do banner
 *     (contraste ≥ 3:1 de texto grande, WCAG 1.4.3: medido em 100% da borda de 320 a 1920px,
 *     inclusive celular deitado) e dá profundidade.
 * Medidas em px de CSS, proporcionais a um corpo de letra de referência (`em`); o CSS escolhe
 * a escala pela largura do cartão (@container profile).
 * Custo: a área do filtro é a caixa do h1 (= banner), sem folga; nada de saturate/backlight.
 */
const GLASS_FILTERS = [
  { id: "glass-sm", em: 44 },
  { id: "glass-md", em: 68 },
  { id: "glass-lg", em: 100 },
] as const;

function GlassFilters() {
  return (
    <svg aria-hidden="true" focusable="false" className="pointer-events-none absolute size-0 overflow-hidden">
      <defs>
        {GLASS_FILTERS.map(({ id, em }) => {
          const px = (k: number, min = 0) => Math.max(min, Math.round(k * em * 100) / 100);
          const core = px(0.02);
          const bevel = px(0.04);
          const lens = px(0.2);
          const rim = px(0.0125, 1);
          // O halo mede-se em px (o contraste é lido a 1–3px da letra), não em em: ≥ 3px sempre.
          const haloGrow = px(0.03, 3);
          const haloBlur = px(0.025, 2);
          return (
            <filter key={id} id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
              {/* 1. lente: relevo → inclinação (0,5 = plano) → deslocamento do banner */}
              <feMorphology in="SourceAlpha" operator="erode" radius={core} result="core" />
              <feGaussianBlur in="core" stdDeviation={bevel} result="bevel" />
              <feOffset in="bevel" dx={-bevel} result="toLeft" />
              <feOffset in="bevel" dx={bevel} result="toRight" />
              <feOffset in="bevel" dy={-bevel} result="toTop" />
              <feOffset in="bevel" dy={bevel} result="toBottom" />
              <feComposite in="toLeft" in2="toRight" operator="arithmetic" k2={0.5} k3={-0.5} k4={0.5} result="slopeX" />
              <feComposite in="toTop" in2="toBottom" operator="arithmetic" k2={0.5} k3={-0.5} k4={0.5} result="slopeY" />
              <feColorMatrix in="slopeX" type="matrix" values="0 0 0 1 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0 1" result="mapX" />
              <feColorMatrix in="slopeY" type="matrix" values="0 0 0 0 0  0 0 0 1 0  0 0 0 0 0  0 0 0 0 1" result="mapY" />
              <feComposite in="mapX" in2="mapY" operator="arithmetic" k2={1} k3={1} result="lensMap" />
              <feDisplacementMap in="SourceGraphic" in2="lensMap" scale={lens} xChannelSelector="R" yChannelSelector="G" result="bent" />
              <feComposite in="bent" in2="SourceAlpha" operator="in" result="body" />
              <feComponentTransfer in="body" result="glass">
                <feFuncR type="linear" slope={1} intercept={0.03} />
                <feFuncG type="linear" slope={1} intercept={0.03} />
                <feFuncB type="linear" slope={1} intercept={0.03} />
              </feComponentTransfer>
              {/* 2. luz (cima/esquerda), com gama para não lavar a letra */}
              <feComposite in="slopeX" in2="slopeY" operator="arithmetic" k2={2} k3={2} k4={-2} result="keyLinear" />
              <feComponentTransfer in="keyLinear" result="key">
                <feFuncA type="gamma" amplitude={0.7} exponent={2.2} offset={0} />
              </feComponentTransfer>
              <feFlood floodColor="#ffffff" result="white" />
              <feComposite in="white" in2="key" operator="in" result="keyWhite" />
              <feComposite in="keyWhite" in2="SourceAlpha" operator="in" result="light" />
              {/* 3. aro: 50% de base + 50% conforme a luz */}
              <feMorphology in="SourceAlpha" operator="erode" radius={rim} result="inset" />
              <feComposite in="SourceAlpha" in2="inset" operator="out" result="rimShape" />
              <feComposite in="rimShape" in2="key" operator="arithmetic" k1={0.5} k2={0.5} result="rimAlpha" />
              <feComposite in="white" in2="rimAlpha" operator="in" result="rim" />
              {/* 4. halo escuro por fora da letra, centrado (deslocado, ele faltava na borda de
                  cima, que é a que encosta no céu claro) */}
              <feMorphology in="SourceAlpha" operator="dilate" radius={haloGrow} result="grown" />
              <feGaussianBlur in="grown" stdDeviation={haloBlur} result="haloSoft" />
              <feComposite in="haloSoft" in2="SourceAlpha" operator="out" result="haloShape" />
              <feFlood floodColor="#05070d" floodOpacity={0.72} />
              <feComposite in2="haloShape" operator="in" result="halo" />
              <feMerge>
                <feMergeNode in="halo" />
                <feMergeNode in="glass" />
                <feMergeNode in="light" />
                <feMergeNode in="rim" />
              </feMerge>
            </filter>
          );
        })}
      </defs>
    </svg>
  );
}

/** Bio em 1ª pessoa, curta e pessoal (texto do Rui, dez/2026). Sem datas, sem pitch. */
function Bio() {
  return (
    <>
      Programo desde os 16 anos. Hoje faço desenvolvimento e design acelerados por IA, crio agentes de
      IA e também atendo alguns nichos locais. No momento, estou construindo um sistema para
      lanchonetes, restaurantes e afins: pedidos pelo celular e painel de controle na mão do dono.
    </>
  );
}

/** "Dev · AI Eng": partes em inglês com lang="en". */
function Tagline() {
  return (
    <>
      {siteConfig.profile.tagline.map((part, index) => (
        <Fragment key={part.text}>
          {/* Espaços de verdade em volta do "·" (oculto do leitor de tela): sem eles o texto
              acessível e o copiar/colar viram "DevAI Eng". */}
          {index > 0 && (
            <>
              {" "}
              <span aria-hidden="true" className="mx-0.5 text-subtle">
                ·
              </span>{" "}
            </>
          )}
          <span lang={part.lang}>{part.text}</span>
        </Fragment>
      ))}
    </>
  );
}

/** Foto redonda sobre a borda do banner (como no LinkedIn); sem foto, monograma. */
function ProfilePhoto() {
  const { photo } = siteConfig.profile;
  return (
    <div className="profile-photo">
      {photo ? (
        <Image
          src={photo}
          alt={`Foto de ${siteConfig.name}`}
          fill
          // Já é um WebP de 20 KB: direto do /public, sem gastar a cota de otimização da Vercel (sem cota, 402).
          unoptimized
          loading="eager"
          className="object-cover"
        />
      ) : (
        <span aria-hidden="true" className="font-display text-[1.75rem] font-bold tracking-[-0.03em] md:text-[2.25rem]">
          {siteConfig.monogram}
        </span>
      )}
    </div>
  );
}

/**
 * Hero: cartão de perfil no formato do LinkedIn (pedido do Rui), na largura toda do conteúdo.
 * O banner traz a paisagem da capa dele, com o orbe de metal líquido no lugar do sol, e o nome em
 * vidro por cima; a foto fica sobre a borda e, abaixo, cargo, o que ele faz, local, ações e uma bio
 * curta. Pessoal: o que há de venda é uma linha só (`profile.offer`).
 */
export function Hero() {
  // Banner em bitmap com hash (cache imutável) e pedido cedo: é fundo em CSS (o navegador só o
  // acharia depois do CSS) e a 1ª pintura do cartão já sai com ele, sem repintar o vidro.
  // Em forced-colors o cartão fica sem banner: lá o preload só gastaria banda (e o Chrome avisa
  // no console que o recurso não foi usado).
  preload(banner.src, { as: "image", fetchPriority: "high", media: "(forced-colors: none)" });

  const cardStyle = { "--d": "0s", "--banner-img": `url(${banner.src})` } as CSSProperties;

  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="hero relative isolate overflow-hidden pb-8 pt-20 md:pb-16 md:pt-24"
    >
      <GlassFilters />

      <div className="container-x">
        <div className="profile-card hero-fade" style={cardStyle}>
          <div className="profile-banner">
            <BannerOrb />
            <h1 id="hero-title" className="glass-name">
              {siteConfig.name}
            </h1>
          </div>

          <div className="profile-body">
            <ProfilePhoto />

            <div className="profile-info">
              <p className="text-[1.125rem] font-medium leading-snug text-fg md:text-[1.25rem]">
                <Tagline />
              </p>
              <p className="profile-offer">{siteConfig.profile.offer}</p>
            </div>

            {/* Flex: os espaços entre os itens não aparecem, mas separam o texto acessível */}
            <p className="profile-meta">
              <span className="@[40rem]/profile:hidden">{siteConfig.location.shortLabel}</span>
              <span className="hidden @[40rem]/profile:inline">{siteConfig.location.label}</span>{" "}
              <span aria-hidden="true" className="profile-meta-dot text-subtle">
                ·
              </span>{" "}
              <a href="#contato-direto" className="bio-link inline-flex min-h-11 items-center">
                Informações de contato
              </a>
            </p>

            <div className="profile-actions">
              <a href="#orcamento" data-cursor="ORÇAMENTO" className="pill pill-solid">
                <span aria-hidden="true" className="relative inline-flex size-2">
                  <span className="absolute inset-0 animate-pulse-dot rounded-full bg-black" />
                  <span className="relative size-2 rounded-full bg-black" />
                </span>
                Disponível para projetos
                <span className="sr-only"> — pedir orçamento</span>
              </a>
              <a
                href={whatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="WHATSAPP"
                className="pill pill-outline"
              >
                {/* Curto no cartão estreito: deixa as redes na mesma linha */}
                <span className="@[32rem]/profile:hidden">Mensagem</span>
                <span className="hidden @[32rem]/profile:inline">Enviar mensagem</span>
                <span className="sr-only"> pelo WhatsApp</span>
                <NewTabHint />
              </a>
              <HeroSocial />
            </div>

            <div className="profile-bio">
              <p className="max-w-3xl text-pretty">
                <Bio />
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
