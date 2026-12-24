import { tools } from "@/data/tools";

/** Sprite estático (public/): cada logo é baixado uma vez, e a faixa só referencia. */
const TOOL_SPRITE = "/icons/tools.svg";

/** Faixa técnica contínua com as ferramentas (transform only, para em reduced motion). */
export function Marquee() {
  const sequence = [...tools, ...tools];

  return (
    <div className="relative overflow-hidden border-y border-line bg-abyss py-5">
      {/* A faixa visual repete os itens para o loop; leitor de tela recebe a lista uma vez. */}
      <p className="sr-only">Ferramentas que uso: {tools.map((tool) => tool.name).join(", ")}.</p>
      <div aria-hidden="true" className="flex w-max animate-marquee">
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex shrink-0 items-center">
            {sequence.map((tool, index) => (
              <li key={`${copy}-${index}`} className="flex items-center">
                <span className="flex items-center gap-3 px-6 md:px-10">
                  <svg className="size-[1.125rem] shrink-0 text-metal-200" fill="currentColor" focusable="false">
                    <use href={`${TOOL_SPRITE}#${tool.icon}`} />
                  </svg>
                  <span className="label-mono whitespace-nowrap text-[0.75rem] text-muted">{tool.name}</span>
                </span>
                <span className="h-1 w-1 rotate-45 bg-white/40" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
