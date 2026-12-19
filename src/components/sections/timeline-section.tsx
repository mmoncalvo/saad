import type { HistoryItem, PeriodItem, SiteContent } from "@shared/types";
import { groupConsecutive } from "@/lib/group";
import { Section } from "@/components/layout/section";
import { YearAccordionItem } from "@/components/year-details";
import { Accordion } from "@/components/ui/accordion";
import { PlaceholderNote } from "@/components/placeholder-note";

// SECCIÓN DE PRUEBA: une Etapas y Año por año en una línea de tiempo. A la izquierda las etapas sobre
// una línea vertical; a la derecha el texto de cada etapa y debajo los años que le corresponden.

type Stage = { key: string; label: string; period?: PeriodItem; years: { year: string; items: HistoryItem[] }[] };

/** "2012–2017" → [2012, 2017]; "2026" → [2026, 2026]. */
function yearRange(period: string): [number, number] | null {
  const match = /^(\d{4})(?:–(\d{4}))?$/.exec(period.trim());
  if (!match) return null;
  return [Number(match[1]), Number(match[2] ?? match[1])];
}

/**
 * Reparte los años de la historia entre las etapas (un año va a la primera etapa que lo incluye).
 * Los años que no caen en ninguna etapa se muestran igual, como un tramo propio, para no perderlos.
 */
function buildStages(periods: PeriodItem[], history: HistoryItem[]): Stage[] {
  const years = groupConsecutive(history, (i) => i.year).map(({ key, items }) => ({ year: key, items }));
  const ranges = periods.map((p) => yearRange(p.period));
  const stages: Stage[] = periods.map((p) => ({ key: `p${p.id}`, label: p.period, period: p, years: [] }));
  const orphans: Stage["years"] = [];
  for (const entry of years) {
    const y = Number(entry.year);
    const index = ranges.findIndex((r) => r && y >= r[0] && y <= r[1]);
    if (index >= 0) stages[index].years.push(entry);
    else orphans.push(entry);
  }
  // Cada tramo de años sueltos seguidos se ubica entre las etapas, en orden cronológico.
  for (const run of groupConsecutiveYears(orphans)) {
    const first = Number(run[0].year);
    const last = run.at(-1)!.year;
    const stage: Stage = { key: `y${first}`, label: run.length > 1 ? `${first}–${last}` : String(first), years: run };
    const at = stages.findIndex((s) => (yearRange(s.label)?.[0] ?? Infinity) > first);
    stages.splice(at < 0 ? stages.length : at, 0, stage);
  }
  return stages;
}

function groupConsecutiveYears(entries: Stage["years"]) {
  const runs: Stage["years"][] = [];
  for (const entry of entries) {
    const last = runs.at(-1);
    if (last && Number(entry.year) === Number(last.at(-1)!.year) + 1) last.push(entry);
    else runs.push([entry]);
  }
  return runs;
}

export function TimelineSection({ about }: { about: SiteContent["about"] }) {
  const stages = buildStages(about.periods, about.history);
  if (stages.length === 0) return null;

  return (
    <Section id="linea-de-tiempo" eyebrow="Sección de prueba" title="Etapas y año por año">
      {/* Un solo acordeón para toda la línea de tiempo: abrir un año cierra el que estaba abierto. */}
      <Accordion render={<ol />}>
        {stages.map((stage, index) => (
          <li key={stage.key} className="grid grid-cols-[minmax(0,1fr)] sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-x-8">
            {/* Etapa, a la izquierda de la línea (en el celular va arriba del texto). */}
            <p className="hidden pt-0.5 text-right font-display text-xl font-medium tabular-nums sm:block">{stage.label}</p>
            <div className={`relative border-l-2 border-primary/30 pl-7 sm:pl-8 ${index === stages.length - 1 ? "pb-2" : "pb-14"}`}>
              <span aria-hidden className="absolute top-2 -left-[7px] size-3 rounded-full bg-primary ring-4 ring-background" />
              <p className="font-display text-xl font-medium tabular-nums sm:hidden">{stage.label}</p>
              {stage.period?.summary && <p className="max-w-3xl text-lg leading-relaxed text-foreground/85">{stage.period.summary}</p>}
              {stage.period?.pending && <PlaceholderNote className={stage.period.summary ? "mt-2" : undefined} />}
              {stage.years.length > 0 && (
                <div className="mt-5 space-y-3">
                  {stage.years.map(({ year, items }) => (
                    <YearAccordionItem key={year} year={year} items={items} />
                  ))}
                </div>
              )}
            </div>
          </li>
        ))}
      </Accordion>
    </Section>
  );
}
