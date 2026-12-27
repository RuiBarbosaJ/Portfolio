import { useId, type ReactNode } from "react";
import type { ServiceId } from "@/data/services";

/**
 * "Planta técnica" de cada serviço: o que o cliente recebe, em linhas finas, com uma única peça em
 * cromado. Decorativa (aria-hidden): o texto ao lado diz o mesmo. Todas usam a mesma tela de 640 × 320.
 *
 * O desenho parado já está completo. As classes `drawing-*` (globals.css) só contam a cena uma vez, em
 * menos de 5 s, quando o desenho aparece na tela.
 */

const LINE = "fill-none stroke-line-strong";
const SOFT = "fill-none stroke-line";
const EDGE = "fill-none stroke-metal-400";

/** Linhas de texto simuladas: [x, y, largura]. */
function Bars({ items, height = 5, className = "fill-metal-600" }: { items: ReadonlyArray<readonly [number, number, number]>; height?: number; className?: string }) {
  return (
    <g className={className}>
      {items.map(([x, y, width]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={width} height={height} />
      ))}
    </g>
  );
}

const drawings: Record<ServiceId, (chrome: string) => ReactNode> = {
  /* Site: a mesma página no computador e no celular. */
  sites: (chrome) => (
    <>
      <g className={LINE}>
        <rect x="84" y="36" width="372" height="244" />
        <path d="M84 60H456" />
        <circle cx="98" cy="48" r="3" />
        <circle cx="110" cy="48" r="3" />
        <circle cx="122" cy="48" r="3" />
        <rect x="186" y="42" width="168" height="12" rx="6" />
      </g>
      <rect x="98" y="74" width="344" height="112" fill={chrome} />
      <path d="M98 160C164 122 222 186 296 148S392 118 442 142V186H98Z" className="fill-void" opacity="0.55" />
      <Bars className="fill-white" height={12} items={[[116, 94, 156], [116, 112, 110]]} />
      <Bars className="fill-metal-200" height={4} items={[[116, 134, 132], [116, 143, 98]]} />
      <rect x="116" y="158" width="62" height="17" className="fill-white" />
      <g className={LINE}>
        <rect x="98" y="198" width="106" height="68" />
        <rect x="217" y="198" width="106" height="68" />
        <rect x="336" y="198" width="106" height="68" />
      </g>
      <Bars items={[[109, 240, 62], [228, 240, 74], [347, 240, 50], [109, 251, 40], [228, 251, 48], [347, 251, 62]]} />
      <g fill={chrome}>
        <rect x="109" y="209" width="20" height="20" />
        <rect x="228" y="209" width="20" height="20" />
        <rect x="347" y="209" width="20" height="20" />
      </g>
      <path d="M84 62H456" className="drawing-scan fill-none stroke-white" />
      <g className="drawing-arrive">
        <rect x="430" y="78" width="122" height="218" rx="15" className="fill-abyss stroke-metal-400" />
        <rect x="474" y="87" width="34" height="5" rx="2.5" className="fill-metal-600" />
        <rect x="441" y="102" width="100" height="72" fill={chrome} />
        <Bars className="fill-white" height={8} items={[[450, 116, 60], [450, 128, 42]]} />
        <rect x="450" y="150" width="38" height="13" className="fill-white" />
        <g className={LINE}>
          <rect x="441" y="184" width="46" height="46" />
          <rect x="495" y="184" width="46" height="46" />
          <rect x="441" y="238" width="46" height="46" />
          <rect x="495" y="238" width="46" height="46" />
        </g>
      </g>
    </>
  ),

  /* Loja: a peça no celular vira pedido pronto e baixa no estoque. */
  ecommerce: (chrome) => (
    <>
      <rect x="84" y="30" width="138" height="260" rx="17" className="fill-abyss stroke-metal-400" />
      <rect x="134" y="40" width="38" height="5" rx="2.5" className="fill-metal-600" />
      <rect x="96" y="56" width="114" height="112" fill={chrome} />
      <path d="M130 94l15-9c4 7 12 7 16 0l15 9-7 14-7-3v31h-18v-31l-7 3z" className="fill-void" opacity="0.8" />
      <Bars className="fill-white" height={7} items={[[96, 180, 78]]} />
      <Bars items={[[96, 193, 46]]} />
      <g className={LINE}>
        <rect x="96" y="208" width="20" height="20" />
        <rect x="122" y="208" width="20" height="20" />
        <rect x="148" y="208" width="20" height="20" />
      </g>
      <rect x="96" y="242" width="114" height="28" className="fill-white" />
      <path d="M145 252h16l2 11h-20zM149 252a4 4 0 0 1 8 0" className="fill-none stroke-black" />

      <path d="M222 160H276" className={EDGE} strokeDasharray="3 5" />
      <g className="drawing-arrive">
        <path d="M276 92H412V222H300L284 238V222H276Z" className="fill-abyss stroke-line-strong" />
        <Bars className="fill-metal-200" height={6} items={[[292, 108, 64]]} />
        <g className={LINE}>
          <rect x="292" y="126" width="18" height="18" />
          <rect x="292" y="150" width="18" height="18" />
        </g>
        <Bars items={[[318, 130, 52], [318, 154, 38], [380, 130, 18], [380, 154, 18]]} />
        <path d="M292 180H398" className={SOFT} />
        <Bars className="fill-white" height={7} items={[[292, 192, 40], [366, 192, 32]]} />
        <path d="M380 210l4 4 8-9M387 214l1 1 8-9" className="fill-none stroke-metal-200" />
      </g>

      <path d="M412 160H452" className={EDGE} strokeDasharray="3 5" />
      <g className={LINE}>
        <rect x="452" y="56" width="124" height="208" />
        <path d="M452 80H576" />
      </g>
      <Bars className="fill-metal-200" height={6} items={[[464, 65, 48]]} />
      {[
        [96, 84],
        [128, 58],
        [160, 82],
        [192, 34],
        [224, 72],
      ].map(([y, width]) => (
        <g key={y}>
          <Bars items={[[464, y!, 34]]} height={4} />
          <rect x="464" y={y! + 9} width="100" height="7" className="fill-surface-2" />
          <rect x="464" y={y! + 9} width={width} height="7" className={`fill-metal-400 ${y === 160 ? "drawing-stock" : ""}`} />
        </g>
      ))}
      <circle cx="222" cy="160" r="4" className="drawing-order fill-white" />
    </>
  ),

  /* Sistema: a planilha vira painel. */
  systems: (chrome) => (
    <>
      <g className={LINE}>
        <rect x="52" y="78" width="160" height="164" />
      </g>
      <path
        d="M52 98.500H212M52 119H212M52 139.500H212M52 160H212M52 180.500H212M52 201H212M52 221.500H212M84 78V242M116 78V242M148 78V242M180 78V242"
        className={SOFT}
      />
      <Bars height={4} items={[[58, 86, 20], [90, 86, 18], [122, 86, 20], [154, 86, 16], [58, 107, 16], [122, 107, 20], [186, 107, 18], [90, 127, 20], [154, 127, 18], [58, 148, 20], [122, 148, 14], [90, 168, 16], [186, 168, 20], [58, 189, 18], [154, 189, 20], [122, 209, 18], [186, 209, 14], [90, 230, 20]]} />
      <rect x="116" y="160" width="64" height="20.500" className="fill-none stroke-white" />
      <text x="148" y="174" textAnchor="middle" className="fill-white font-mono text-[11px]">#REF!</text>

      <path d="M228 160H262M254 152l8 8-8 8" className={EDGE} />

      <g className={LINE}>
        <rect x="280" y="40" width="312" height="240" />
        <path d="M326 40V280" />
      </g>
      <g className="fill-metal-600">
        <rect x="296" y="56" width="14" height="14" className="fill-white" />
        <rect x="296" y="84" width="14" height="14" />
        <rect x="296" y="112" width="14" height="14" />
        <rect x="296" y="140" width="14" height="14" />
      </g>
      <g className={LINE}>
        <rect x="340" y="54" width="74" height="46" />
        <rect x="422" y="54" width="74" height="46" />
        <rect x="504" y="54" width="74" height="46" />
      </g>
      <Bars height={4} items={[[350, 64, 30], [432, 64, 38], [514, 64, 26]]} />
      <Bars className="fill-white" height={11} items={[[350, 78, 44], [432, 78, 30], [514, 78, 50]]} />
      <g className="drawing-bars" fill={chrome}>
        {[44, 62, 52, 78, 70, 96, 88, 112].map((height, index) => (
          <rect
            key={height}
            x={342 + index * 30}
            y={234 - height}
            width="20"
            height={height}
            style={{ animationDelay: `${0.5 + index * 0.08}s` }}
          />
        ))}
      </g>
      <path d="M340 234H578" className={LINE} />
      <Bars height={4} items={[[340, 248, 84], [340, 260, 60], [530, 248, 48], [530, 260, 36]]} />
    </>
  ),

  /* UI/UX: do rascunho à tela pronta. */
  uiux: (chrome) => (
    <>
      <g className={LINE}>
        <rect x="104" y="40" width="432" height="240" />
        <rect x="124" y="60" width="188" height="118" />
        <path d="M124 60L312 178M312 60L124 178" />
        <rect x="124" y="192" width="188" height="12" />
        <rect x="124" y="212" width="132" height="12" />
        <rect x="124" y="238" width="76" height="24" />
      </g>
      <path d="M320 40V280" className="fill-none stroke-white" strokeDasharray="4 5" />
      <rect x="328" y="60" width="188" height="118" fill={chrome} />
      <Bars className="fill-white" height={12} items={[[328, 192, 188]]} />
      <Bars className="fill-metal-400" height={8} items={[[328, 213, 132]]} />
      <rect x="328" y="238" width="76" height="24" className="fill-white" />
      <path d="M362 245l9 5-9 5z" className="fill-black" />
      <g className="fill-black stroke-white">
        <rect x="100" y="36" width="8" height="8" />
        <rect x="532" y="36" width="8" height="8" />
        <rect x="100" y="276" width="8" height="8" />
        <rect x="532" y="276" width="8" height="8" />
      </g>
      <g className={EDGE}>
        <path d="M552 60V178M547 60H557M547 178H557" />
        <path d="M328 24H516M328 19V29M516 19V29" />
      </g>
      <path d="M404 250l0 26 7-6 5 11 6-3-5-10 9-1z" className="drawing-cursor fill-white stroke-black" />
    </>
  ),

  /* Identidade: construção da marca, letra e escala de tons. */
  branding: (chrome) => (
    <>
      <g className={SOFT}>
        <path d="M72 160H336M204 28V292M111 67L297 253M297 67L111 253" />
        <rect x="112" y="68" width="184" height="184" />
      </g>
      <g className={LINE}>
        <circle cx="204" cy="160" r="92" />
        <circle cx="204" cy="160" r="46" />
      </g>
      <circle cx="204" cy="160" r="112" className={`drawing-spin ${EDGE}`} strokeDasharray="2 10" />
      <path d="M204 68A92 92 0 0 1 204 252Z" fill={chrome} />
      <circle cx="158" cy="160" r="46" className="fill-white" />
      <text x="380" y="164" className="fill-white font-display text-[112px] font-bold tracking-[-0.05em]">Aa</text>
      <path d="M380 86H560M380 164H560" className={LINE} strokeDasharray="3 5" />
      <g>
        <rect x="380" y="194" width="30" height="30" className="fill-white" />
        <rect x="410" y="194" width="30" height="30" className="fill-metal-200" />
        <rect x="440" y="194" width="30" height="30" className="fill-metal-400" />
        <rect x="470" y="194" width="30" height="30" className="fill-metal-600" />
        <rect x="500" y="194" width="30" height="30" className="fill-metal-700" />
        <rect x="530" y="194" width="30" height="30" className="fill-metal-800" />
      </g>
      <Bars items={[[380, 240, 180], [380, 252, 132]]} />
    </>
  ),

  /* Automação: a mensagem chega, a IA resolve e a resposta volta. */
  automation: (chrome) => (
    <>
      <path d="M60 64H222V118H84L70 132V118H60Z" className="fill-abyss stroke-line-strong" />
      <Bars className="fill-metal-200" height={6} items={[[76, 80, 118], [76, 95, 76]]} />
      <g className="drawing-arrive">
        <path d="M60 198H222V252H212V266L198 252H60Z" fill={chrome} />
        <Bars className="fill-black" height={6} items={[[76, 214, 104], [76, 229, 128]]} />
      </g>

      <path d="M222 91H280L306 128M306 192L280 225H222" className={EDGE} strokeDasharray="3 5" />
      <circle cx="336" cy="160" r="60" className={`drawing-spin ${EDGE}`} strokeDasharray="2 9" />
      <circle cx="336" cy="160" r="46" fill={chrome} />
      <circle cx="336" cy="160" r="46" className={LINE} />
      <text x="336" y="169" textAnchor="middle" className="fill-black font-display text-[26px] font-bold">IA</text>

      <path d="M396 160H470M384 126L424 76H470M384 194L424 244H470" className={EDGE} strokeDasharray="3 5" />
      <g className={LINE}>
        <rect x="470" y="48" width="112" height="56" />
        <rect x="470" y="132" width="112" height="56" />
        <rect x="470" y="216" width="112" height="56" />
        <path d="M484 66H508V88H484ZM484 73H508M490 62V68M502 62V68" />
        <path d="M486 154H506L509 174H483ZM491 154a5 5 0 0 1 10 0" />
        <path d="M484 256V246M492 256V238M500 256V242M508 256V232" />
      </g>
      <Bars height={5} items={[[520, 66, 48], [520, 78, 34], [520, 150, 48], [520, 162, 28], [520, 234, 48], [520, 246, 40]]} />
      <circle cx="222" cy="91" r="4" className="drawing-message fill-white" />
    </>
  ),
};

export function ServiceDrawing({ id }: { id: ServiceId }) {
  const gradient = `cromado-${useId()}`;
  return (
    <svg viewBox="0 0 640 320" aria-hidden="true" focusable="false" className="drawing">
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0d0d0d" />
          <stop offset="0.34" stopColor="#4d4d4d" />
          <stop offset="0.48" stopColor="#f2f2f2" />
          <stop offset="0.56" stopColor="#7a7a7a" />
          <stop offset="0.8" stopColor="#1a1a1a" />
          <stop offset="1" stopColor="#3a3a3a" />
        </linearGradient>
      </defs>
      {drawings[id](`url(#${gradient})`)}
    </svg>
  );
}
