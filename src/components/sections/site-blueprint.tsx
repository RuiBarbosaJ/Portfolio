/**
 * Ilustração do card flagship: "planta técnica" de um site sob medida
 * (desktop + mobile) com reflexo cromado e linha de varredura.
 * SVG estático + 1 animação CSS em transform (barata em qualquer GPU).
 */
export function SiteBlueprint() {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-abyss">
      <div className="bg-grid absolute inset-0 opacity-70" />
      <svg
        viewBox="0 0 600 520"
        preserveAspectRatio="xMidYMid meet"
        className="absolute inset-0 h-full w-full p-6 sm:p-10"
      >
        <defs>
          <linearGradient id="bp-chrome" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#0d0d0d" />
            <stop offset="0.34" stopColor="#4d4d4d" />
            <stop offset="0.48" stopColor="#f2f2f2" />
            <stop offset="0.56" stopColor="#7a7a7a" />
            <stop offset="0.8" stopColor="#1a1a1a" />
            <stop offset="1" stopColor="#3a3a3a" />
          </linearGradient>
          <linearGradient id="bp-scan" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#fff" stopOpacity="0.18" />
          </linearGradient>
          <clipPath id="bp-screen">
            <rect x="40" y="80" width="400" height="330" />
          </clipPath>
        </defs>

        {/* Janela desktop */}
        <g fill="none" stroke="rgb(255 255 255 / 0.28)" strokeWidth="1">
          <rect x="40" y="50" width="400" height="360" />
          <line x1="40" y1="80" x2="440" y2="80" />
          <rect x="54" y="61" width="8" height="8" />
          <rect x="68" y="61" width="8" height="8" />
          <rect x="82" y="61" width="8" height="8" />
          <rect x="150" y="60" width="180" height="11" rx="5.5" />
        </g>
        <text x="240" y="68.5" textAnchor="middle" fill="#666" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="1">
          SUAMARCA.COM.BR
        </text>

        <g clipPath="url(#bp-screen)">
          <rect x="56" y="96" width="368" height="150" fill="url(#bp-chrome)" />
          <path
            d="M56 210 C 130 160, 190 250, 270 196 S 380 150, 424 186 L 424 246 L 56 246 Z"
            fill="#000"
            opacity="0.55"
          />
          <rect x="76" y="120" width="170" height="13" fill="#fff" />
          <rect x="76" y="140" width="120" height="13" fill="#fff" />
          <rect x="76" y="168" width="150" height="4" fill="rgb(255 255 255 / 0.55)" />
          <rect x="76" y="178" width="110" height="4" fill="rgb(255 255 255 / 0.55)" />
          <rect x="76" y="200" width="74" height="20" fill="#fff" />
          <rect x="158" y="200" width="66" height="20" fill="none" stroke="#fff" strokeOpacity="0.6" />

          <g fill="none" stroke="rgb(255 255 255 / 0.22)">
            <rect x="56" y="262" width="114" height="84" />
            <rect x="183" y="262" width="114" height="84" />
            <rect x="310" y="262" width="114" height="84" />
          </g>
          <g fill="rgb(255 255 255 / 0.4)">
            <rect x="68" y="320" width="60" height="4" />
            <rect x="195" y="320" width="74" height="4" />
            <rect x="322" y="320" width="52" height="4" />
            <rect x="68" y="330" width="40" height="4" opacity="0.5" />
            <rect x="195" y="330" width="46" height="4" opacity="0.5" />
            <rect x="322" y="330" width="62" height="4" opacity="0.5" />
          </g>
          <rect x="68" y="274" width="22" height="22" fill="url(#bp-chrome)" />
          <rect x="195" y="274" width="22" height="22" fill="url(#bp-chrome)" />
          <rect x="322" y="274" width="22" height="22" fill="url(#bp-chrome)" />
          <g fill="rgb(255 255 255 / 0.16)">
            <rect x="56" y="362" width="368" height="3" />
            <rect x="56" y="372" width="240" height="3" />
          </g>

          <g className="blueprint-scan">
            <rect x="40" y="-60" width="400" height="60" fill="url(#bp-scan)" />
            <line x1="40" y1="0" x2="440" y2="0" stroke="#fff" strokeOpacity="0.7" />
          </g>
        </g>

        {/* Mobile sobreposto */}
        <g>
          <rect x="430" y="220" width="130" height="250" rx="16" fill="#050505" stroke="rgb(255 255 255 / 0.45)" />
          <rect x="478" y="230" width="34" height="5" rx="2.5" fill="rgb(255 255 255 / 0.3)" />
          <rect x="442" y="246" width="106" height="78" fill="url(#bp-chrome)" />
          <rect x="452" y="262" width="62" height="8" fill="#fff" />
          <rect x="452" y="275" width="44" height="8" fill="#fff" />
          <rect x="452" y="298" width="40" height="12" fill="#fff" />
          <g fill="none" stroke="rgb(255 255 255 / 0.22)">
            <rect x="442" y="334" width="50" height="50" />
            <rect x="498" y="334" width="50" height="50" />
            <rect x="442" y="390" width="50" height="50" />
            <rect x="498" y="390" width="50" height="50" />
          </g>
        </g>

        {/* Cotas técnicas */}
        <g stroke="rgb(255 255 255 / 0.35)" fill="none">
          <line x1="40" y1="30" x2="440" y2="30" />
          <line x1="40" y1="25" x2="40" y2="35" />
          <line x1="440" y1="25" x2="440" y2="35" />
          <line x1="575" y1="220" x2="575" y2="470" />
          <line x1="570" y1="220" x2="580" y2="220" />
          <line x1="570" y1="470" x2="580" y2="470" />
        </g>
        <g fill="#8a8a8a" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="1.2">
          <text x="240" y="24" textAnchor="middle">DESKTOP — 1440</text>
          <text x="590" y="345" textAnchor="middle" transform="rotate(90 590 345)">
            MOBILE — 390
          </text>
          <text x="40" y="436">GRID 12 · SEO · 60 FPS</text>
        </g>
      </svg>
    </div>
  );
}
