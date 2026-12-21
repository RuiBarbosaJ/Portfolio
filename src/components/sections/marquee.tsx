import { services } from "@/data/services";

/** Faixa técnica contínua (transform only, pausa em reduced motion). */
export function Marquee() {
  const items = services.map((service) => service.shortTitle);
  const sequence = [...items, ...items];

  return (
    <div aria-hidden="true" className="relative overflow-hidden border-y border-line bg-abyss py-5">
      <div className="flex w-max animate-marquee">
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex shrink-0 items-center">
            {sequence.map((item, index) => (
              <li key={`${copy}-${index}`} className="flex items-center">
                <span className="label-mono px-6 text-[0.75rem] text-muted md:px-10">{item}</span>
                <span className="h-1 w-1 rotate-45 bg-white/40" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
