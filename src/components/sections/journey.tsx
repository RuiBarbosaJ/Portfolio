import {
  BookOpen,
  Briefcase,
  ChartColumn,
  CodeXml,
  GraduationCap,
  Server,
  Store,
  type LucideIcon,
} from "lucide-react";
import { JourneyFold, JourneyMeta } from "@/components/sections/journey-fold";
import { Reveal } from "@/components/ui/reveal";
import { education, experience, type JourneyGroup, type JourneyItemIcon } from "@/data/journey";

const ITEM_ICONS: Record<JourneyItemIcon, LucideIcon> = {
  code: CodeXml,
  server: Server,
  data: ChartColumn,
  store: Store,
  graduation: GraduationCap,
  course: BookOpen,
};

const MARK_ICONS: Record<NonNullable<JourneyGroup["markIcon"]>, LucideIcon> = {
  briefcase: Briefcase,
  book: BookOpen,
};

/** Empresa/instituição com as passagens penduradas num tronco (└─). `startOpen`: a 1ª já vem aberta. */
function Group({ group, startOpen }: { group: JourneyGroup; startOpen: boolean }) {
  const MarkIcon = group.markIcon ? MARK_ICONS[group.markIcon] : null;

  return (
    <li className="journey-group">
      <div className="flex items-start gap-[min(1rem,5vw)]">
        <span aria-hidden="true" className="journey-mark">
          {MarkIcon ? <MarkIcon size={16} strokeWidth={1.5} /> : group.monogram}
        </span>
        <div className="flex min-h-10 min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <h4 className="min-w-0 text-[1.0625rem] font-medium text-fg [overflow-wrap:anywhere]">{group.name}</h4>
          {(group.place || group.current) && (
            <p className="label-mono flex min-w-0 flex-wrap items-center gap-x-2.5 text-subtle [overflow-wrap:anywhere]">
              {group.place}
              {group.current && (
                <span className="inline-flex shrink-0 items-center gap-1.5 text-fg">
                  <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-white" />
                  Atual
                </span>
              )}
            </p>
          )}
        </div>
      </div>

      <ul className="journey-items">
        {group.items.map((item, index) => {
          const Icon = ITEM_ICONS[item.icon];
          return (
            <li key={item.title} className="journey-item">
              <span aria-hidden="true" className="journey-node">
                <Icon size={14} strokeWidth={1.5} />
              </span>
              {item.gained ? (
                <JourneyFold title={item.title} meta={item.meta} startOpen={startOpen && index === 0}>
                  <p className="mt-3 max-w-prose text-pretty text-[0.9375rem] leading-relaxed text-muted">
                    {item.gained}
                  </p>
                  {item.tags && (
                    <ul className="mt-3.5 flex flex-wrap gap-1.5">
                      {item.tags.map((tag) => (
                        <li key={tag} className="journey-tag">
                          {tag}
                        </li>
                      ))}
                    </ul>
                  )}
                </JourneyFold>
              ) : (
                <>
                  <p className="text-base text-fg [overflow-wrap:anywhere]">{item.title}</p>
                  <JourneyMeta>{item.meta}</JourneyMeta>
                </>
              )}
            </li>
          );
        })}
      </ul>
    </li>
  );
}

function Column({ title, groups }: { title: string; groups: readonly JourneyGroup[] }) {
  return (
    <>
      <h3 className="label-mono flex items-center gap-3 text-muted">
        <span aria-hidden="true" className="h-px w-8 bg-line-strong" />
        {title}
      </h3>
      <ul className="mt-6 border-t border-line">
        {groups.map((group, index) => (
          <Group key={group.name} group={group} startOpen={index === 0} />
        ))}
      </ul>
    </>
  );
}

/** Trajetória: experiência + formação, sem datas — só o que cada passagem somou. */
export function Journey() {
  return (
    <section id="trajetoria" aria-labelledby="trajetoria-titulo" className="section-y relative border-t border-line">
      <div className="container-x">
        <Reveal>
          <p className="label-mono flex items-center gap-3 text-muted">
            <span className="text-fg">03</span>
            <span aria-hidden="true" className="text-subtle">
              {"//"}
            </span>
            <span>Trajetória</span>
          </p>
          <h2
            id="trajetoria-titulo"
            className="text-display mt-6 min-w-0 max-w-4xl text-section text-balance [overflow-wrap:anywhere]"
          >
            O que cada passagem somou.
          </h2>
          <p className="mt-5 max-w-xl text-pretty text-[1.0625rem] leading-relaxed text-muted lg:mt-6">
            Do balcão à automação fiscal: cada lugar por onde passei acrescentou alguma coisa ao jeito que eu
            construo hoje.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-12 md:mt-16 lg:grid-cols-2 lg:gap-0">
          <Reveal className="min-w-0 lg:pr-12">
            <Column title="Experiência" groups={experience} />
          </Reveal>
          <Reveal delay={0.08} className="min-w-0 lg:border-l lg:border-line lg:pl-12">
            <div className="journey-follow">
              <Column title="Formação" groups={education} />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
