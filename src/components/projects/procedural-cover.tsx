import type { ReactElement } from "react";
import type { CoverMotif, Project } from "@/data/projects";

/**
 * Capa procedural Sci-Fi Clean (P&B) usada enquanto `coverImage` é null.
 * SVG vetorial 16:10 (1600×1000): grid técnico, tipografia mono, título
 * cromado e um motivo geométrico único por projeto. Nunca um placeholder vazio.
 * IDs de gradiente são prefixados pelo slug (sem colisão no DOM).
 */

const MONO = "var(--font-mono)";
const DISPLAY = "var(--font-display)";
const SANS = "var(--font-sans)";

function Defs({ uid }: { uid: string }) {
  return (
    <defs>
      <linearGradient id={`${uid}-chrome`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#141414" />
        <stop offset="0.3" stopColor="#5c5c5c" />
        <stop offset="0.46" stopColor="#f5f5f5" />
        <stop offset="0.54" stopColor="#8e8e8e" />
        <stop offset="0.78" stopColor="#1f1f1f" />
        <stop offset="1" stopColor="#4c4c4c" />
      </linearGradient>
      <linearGradient id={`${uid}-chrome-v`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.42" stopColor="#d9d9d9" />
        <stop offset="0.5" stopColor="#6e6e6e" />
        <stop offset="0.62" stopColor="#ededed" />
        <stop offset="1" stopColor="#8a8a8a" />
      </linearGradient>
      <radialGradient id={`${uid}-glow`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#fff" stopOpacity="0.13" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      <pattern id={`${uid}-grid`} width="80" height="80" patternUnits="userSpaceOnUse">
        <path d="M80 0H0V80" fill="none" stroke="#fff" strokeOpacity="0.055" />
      </pattern>
    </defs>
  );
}

function Check({ x, y, size = 22 }: { x: number; y: number; size?: number }) {
  const s = size / 22;
  return (
    <path
      d={`M${x} ${y + 11 * s} l${7 * s} ${7 * s} l${15 * s} ${-16 * s}`}
      fill="none"
      stroke="#fff"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

function Storefront({ uid }: { uid: string }) {
  const bars = [120, 180, 150, 230, 200, 260, 210, 300, 270, 330];
  return (
    <g>
      {/* Painel administrativo */}
      <rect x="300" y="190" width="640" height="500" fill="#080808" stroke="#fff" strokeOpacity="0.28" />
      <line x1="300" y1="234" x2="940" y2="234" stroke="#fff" strokeOpacity="0.2" />
      <circle cx="324" cy="212" r="5" fill="#fff" fillOpacity="0.35" />
      <circle cx="342" cy="212" r="5" fill="#fff" fillOpacity="0.2" />
      <text x="920" y="218" textAnchor="end" fill="#777" fontSize="16" fontFamily={MONO} letterSpacing="3">
        PAINEL · ESTOQUE &amp; VENDAS
      </text>
      <g fill="#fff">
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x="324" y={266 + i * 40} width={i === 1 ? 92 : 74} height="8" opacity={i === 1 ? 0.85 : 0.25} />
        ))}
      </g>
      <line x1="440" y1="234" x2="440" y2="690" stroke="#fff" strokeOpacity="0.14" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={468 + i * 156} y="262" width="138" height="82" fill="none" stroke="#fff" strokeOpacity="0.18" />
          <rect x={484 + i * 156} y="282" width="46" height="8" fill="#fff" opacity="0.4" />
          <rect x={484 + i * 156} y="304" width={70 - i * 10} height="18" fill={`url(#${uid}-chrome)`} />
        </g>
      ))}
      <line x1="468" y1="650" x2="914" y2="650" stroke="#fff" strokeOpacity="0.25" />
      {bars.map((height, i) => (
        <rect
          key={i}
          x={480 + i * 43}
          y={650 - height}
          width="26"
          height={height}
          fill={`url(#${uid}-chrome-v)`}
          opacity={0.35 + i * 0.065}
        />
      ))}

      {/* Conector painel ↔ loja */}
      <line x1="940" y1="440" x2="1040" y2="440" stroke="#fff" strokeOpacity="0.5" strokeDasharray="6 8" />
      <circle cx="940" cy="440" r="6" fill="#fff" />
      <circle cx="1040" cy="440" r="6" fill="none" stroke="#fff" />

      {/* Loja no celular */}
      <rect x="1040" y="140" width="300" height="620" rx="42" fill="#070707" stroke="#fff" strokeOpacity="0.55" strokeWidth="2" />
      <rect x="1158" y="158" width="64" height="10" rx="5" fill="#fff" fillOpacity="0.25" />
      {[0, 1].map((row) =>
        [0, 1].map((col) => (
          <g key={`${row}-${col}`}>
            <rect
              x={1064 + col * 134}
              y={196 + row * 196}
              width="118"
              height="120"
              fill={`url(#${uid}-chrome)`}
              opacity={row === col ? 1 : 0.75}
            />
            <rect x={1064 + col * 134} y={328 + row * 196} width="88" height="8" fill="#fff" opacity="0.6" />
            <rect x={1064 + col * 134} y={346 + row * 196} width="52" height="8" fill="#fff" opacity="0.3" />
          </g>
        )),
      )}
      <rect x="1064" y="680" width="252" height="52" fill="#fff" />
      <text x="1190" y="712" textAnchor="middle" fill="#000" fontSize="15" fontFamily={MONO} letterSpacing="2.5">
        FINALIZAR NO WHATSAPP
      </text>
    </g>
  );
}

const SPED_ROWS = [
  "|0000|019|0|01112026|30112026|EMPRESA MODELO LTDA|00000000000191||MA|",
  "|0001|0|",
  "|0150|0001|CLIENTE EXEMPLO|1058||||2105302|",
  "|0200|PRD001|PRODUTO PADRAO|||UN|00|",
  "|C100|0|1|0001|55|00|001|000123|01112026|150,00|",
  "|C170|1|PRD001||1,00|UN|150,00|0|0|5102|",
  "|C190|000|5102|18,00|150,00|150,00|27,00|",
  "|E110|27,00|0|0|0|27,00|0|0|0|",
  "|H010|PRD001|UN|1,00|150,00|150,00|0|",
  "|9900|C100|1|",
  "|9999|42|",
];

function Ledger({ uid }: { uid: string }) {
  const highlight = 5;
  return (
    <g>
      <rect x="150" y="150" width="1300" height="560" fill="#070707" stroke="#fff" strokeOpacity="0.22" />
      <line x1="230" y1="150" x2="230" y2="710" stroke="#fff" strokeOpacity="0.14" />
      <rect x="150" y={180 + highlight * 46} width="1300" height="40" fill={`url(#${uid}-chrome)`} />
      {SPED_ROWS.map((row, i) => (
        <g key={row}>
          <text x="190" y={207 + i * 46} textAnchor="middle" fill="#555" fontSize="16" fontFamily={MONO}>
            {String(i + 1).padStart(3, "0")}
          </text>
          <text
            x="256"
            y={208 + i * 46}
            fill={i === highlight ? "#000" : "#9a9a9a"}
            fontSize="20"
            fontFamily={MONO}
            letterSpacing="1"
          >
            {row}
          </text>
          {i !== highlight ? <Check x={1390} y={190 + i * 46} size={18} /> : null}
        </g>
      ))}
      <text x="1400" y={208 + highlight * 46} textAnchor="end" fill="#000" fontSize="16" fontFamily={MONO} letterSpacing="3">
        VALIDANDO
      </text>
      <circle cx="1330" cy="770" r="74" fill="none" stroke={`url(#${uid}-chrome)`} strokeWidth="3" />
      <circle cx="1330" cy="770" r="60" fill="none" stroke="#fff" strokeOpacity="0.25" strokeDasharray="4 7" />
      <text x="1330" y="768" textAnchor="middle" fill="#fff" fontSize="18" fontFamily={MONO} letterSpacing="3">
        SPED
      </text>
      <text x="1330" y="792" textAnchor="middle" fill="#8a8a8a" fontSize="13" fontFamily={MONO} letterSpacing="2.5">
        VALIDADO
      </text>
    </g>
  );
}

function Orbit({ uid }: { uid: string }) {
  const cx = 540;
  const cy = 440;
  const r = 250;
  const circumference = 2 * Math.PI * r;
  const slots: Array<[number, number]> = [
    [-96, 26],
    [-58, 18],
    [-30, 34],
    [18, 22],
    [64, 30],
    [118, 16],
    [150, 28],
    [205, 20],
  ];
  return (
    <g>
      <circle cx={cx} cy={cy} r="310" fill="none" stroke="#fff" strokeOpacity="0.1" />
      {Array.from({ length: 48 }, (_, i) => {
        const angle = (i / 48) * Math.PI * 2;
        const major = i % 4 === 0;
        const inner = major ? 282 : 290;
        // Duas casas: sen/cos diferem no último dígito entre o Node e o navegador (aviso de hidratação).
        const point = (value: number) => Math.round(value * 100) / 100;
        return (
          <line
            key={i}
            x1={point(cx + Math.cos(angle) * inner)}
            y1={point(cy + Math.sin(angle) * inner)}
            x2={point(cx + Math.cos(angle) * 300)}
            y2={point(cy + Math.sin(angle) * 300)}
            stroke="#fff"
            strokeOpacity={major ? 0.6 : 0.2}
            strokeWidth={major ? 2 : 1}
          />
        );
      })}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#fff" strokeOpacity="0.08" strokeWidth="22" />
      {slots.map(([start, sweep]) => (
        <circle
          key={start}
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={`url(#${uid}-chrome)`}
          strokeWidth="22"
          strokeDasharray={`${(sweep / 360) * circumference} ${circumference}`}
          transform={`rotate(${start} ${cx} ${cy})`}
        />
      ))}
      <line x1={cx} y1={cy} x2={cx + 170} y2={cy - 120} stroke="#fff" strokeWidth="2" />
      <circle cx={cx + 170} cy={cy - 120} r="7" fill="#fff" />
      <circle cx={cx} cy={cy} r="5" fill="#fff" />
      <text x={cx} y={cy - 70} textAnchor="middle" fill="#8a8a8a" fontSize="18" fontFamily={MONO} letterSpacing="4">
        AGENDA · HOJE
      </text>
      <text x={cx} y={cy + 92} textAnchor="middle" fill="#fff" fontSize="96" fontWeight="700" fontFamily={DISPLAY} letterSpacing="-3">
        09:30
      </text>
      <text x={cx} y={cy + 130} textAnchor="middle" fill="#8a8a8a" fontSize="16" fontFamily={MONO} letterSpacing="4">
        PRÓXIMO HORÁRIO
      </text>

      {/* Conversa do bot de agendamento */}
      <text x="980" y="200" fill="#8a8a8a" fontSize="16" fontFamily={MONO} letterSpacing="4">
        BOT WHATSAPP · 24H
      </text>
      <rect x="980" y="230" width="380" height="84" rx="28" fill="none" stroke="#fff" strokeOpacity="0.35" />
      <text x="1012" y="281" fill="#cfcfcf" fontSize="24" fontFamily={SANS}>
        Tem horário amanhã às 9h?
      </text>
      <rect x="1060" y="336" width="440" height="128" rx="28" fill={`url(#${uid}-chrome)`} />
      <text x="1094" y="390" fill="#000" fontSize="24" fontWeight="600" fontFamily={SANS}>
        Agendado: amanhã, 09:30.
      </text>
      <text x="1094" y="426" fill="#111" fontSize="20" fontFamily={SANS}>
        Lembrete enviado 1h antes.
      </text>
      <rect x="980" y="486" width="250" height="76" rx="28" fill="none" stroke="#fff" strokeOpacity="0.35" />
      <text x="1012" y="533" fill="#cfcfcf" fontSize="24" fontFamily={SANS}>
        Perfeito!
      </text>
      <Check x={1186} y={512} size={20} />
    </g>
  );
}

function Pipeline({ uid }: { uid: string }) {
  const nodes = [
    { label: "01 ENTRADA", title: "Rotina" },
    { label: "02 API", title: "FastAPI" },
    { label: "03 QA", title: "Testes" },
    { label: "04 SAÍDA", title: "Entrega" },
  ];
  const checks = ["LINT", "TESTES AUTOMATIZADOS", "BUILD", "PACOTE DE OPERAÇÃO"];
  return (
    <g>
      <text x="150" y="200" fill="#8a8a8a" fontSize="16" fontFamily={MONO} letterSpacing="4">
        ESTEIRA · CI/CD
      </text>
      {nodes.map((node, i) => {
        const x = 150 + i * 340;
        const filled = i === 1;
        return (
          <g key={node.label}>
            <rect
              x={x}
              y="240"
              width="280"
              height="170"
              fill={filled ? `url(#${uid}-chrome)` : "#080808"}
              stroke={filled ? "none" : `url(#${uid}-chrome)`}
              strokeWidth="2"
            />
            <text x={x + 24} y="280" fill={filled ? "#000" : "#8a8a8a"} fontSize="16" fontFamily={MONO} letterSpacing="3">
              {node.label}
            </text>
            <text x={x + 24} y="372" fill={filled ? "#000" : "#fff"} fontSize="52" fontWeight="700" fontFamily={DISPLAY} letterSpacing="-2">
              {node.title}
            </text>
            {i < nodes.length - 1 ? (
              <g stroke="#fff" strokeOpacity="0.6" strokeWidth="2" fill="none">
                <line x1={x + 284} y1="325" x2={x + 332} y2="325" />
                <path d={`M${x + 322} 317 l10 8 l-10 8`} />
              </g>
            ) : null}
          </g>
        );
      })}
      {checks.map((label, i) => (
        <g key={label}>
          <Check x={150} y={480 + i * 58} size={20} />
          <text x="200" y={500 + i * 58} fill="#bdbdbd" fontSize="20" fontFamily={MONO} letterSpacing="3">
            {label}
          </text>
          <rect x="640" y={488 + i * 58} width="810" height="8" fill="#fff" fillOpacity="0.08" />
          <rect x="640" y={488 + i * 58} width={810} height="8" fill={`url(#${uid}-chrome)`} opacity={0.55 + i * 0.12} />
        </g>
      ))}
    </g>
  );
}

const MOTIFS: Record<CoverMotif, (props: { uid: string }) => ReactElement> = {
  storefront: Storefront,
  ledger: Ledger,
  orbit: Orbit,
  pipeline: Pipeline,
};

function Crosshair({ x, y }: { x: number; y: number }) {
  return (
    <g stroke="#fff" strokeOpacity="0.5">
      <line x1={x - 12} y1={y} x2={x + 12} y2={y} />
      <line x1={x} y1={y - 12} x2={x} y2={y + 12} />
    </g>
  );
}

interface ProceduralCoverProps {
  project: Project;
  number: string;
}

export function ProceduralCover({ project, number }: ProceduralCoverProps) {
  const uid = `cv-${project.slug}`;
  const Motif = MOTIFS[project.cover.motif];
  const domain = project.link
    ? project.link.replace(/^https?:\/\//, "").replace(/\/$/, "").toUpperCase()
    : project.inDevelopment
      ? "EM CONSTRUÇÃO"
      : "DEMONSTRAÇÃO SOB SOLICITAÇÃO";

  return (
    <svg
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
      focusable="false"
    >
      <Defs uid={uid} />
      <rect width="1600" height="1000" fill="#050505" />
      <rect width="1600" height="1000" fill={`url(#${uid}-grid)`} />
      <ellipse cx="1000" cy="420" rx="760" ry="520" fill={`url(#${uid}-glow)`} />

      <Motif uid={uid} />

      <Crosshair x={48} y={48} />
      <Crosshair x={1552} y={48} />
      <Crosshair x={48} y={952} />
      <Crosshair x={1552} y={952} />

      <g fontFamily={MONO} fontSize="18" letterSpacing="4" fill="#8a8a8a">
        <text x="80" y="100">
          CASE {number} — {project.category.toUpperCase()}
        </text>
        <text x="1520" y="100" textAnchor="end">
          {project.cover.code}
        </text>
        <text x="80" y="935">
          {domain}
        </text>
        <text x="1520" y="935" textAnchor="end">
          {project.stack.slice(0, 3).join(" · ").toUpperCase()}
        </text>
      </g>

      <text
        x="76"
        y="868"
        fill={`url(#${uid}-chrome-v)`}
        fontSize="124"
        fontWeight="700"
        fontFamily={DISPLAY}
        letterSpacing="-5"
      >
        {project.title}
      </text>
    </svg>
  );
}
