import type { SiteContent } from "@shared/types";
import { groupConsecutive } from "@/lib/group";
import { Section, SectionHeader } from "@/components/layout/section";
import { YearDetails } from "@/components/year-details";
import { PlaceholderNote } from "@/components/placeholder-note";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function SubHeading({ children }: { children: React.ReactNode }) {
  return <h3 className="mb-6 font-display text-2xl font-medium">{children}</h3>;
}

export function AboutSection({ about }: { about: SiteContent["about"] }) {
  const years = groupConsecutive(about.history, (i) => i.year);

  return (
    <Section id="quienes-somos" className="bg-muted/40">
      {/* El título va en la columna izquierda, con la presentación; la tarjeta se centra a su lado. */}
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <SectionHeader eyebrow="La sociedad" title="Quiénes somos" className="mb-10" />
          {about.intro && <p className="text-xl leading-relaxed text-foreground/90">{about.intro}</p>}
        </div>
        {about.origins && (
          <Card>
            <CardHeader>
              <CardTitle className="mb-3 font-display text-lg font-medium">Orígenes e historia</CardTitle>
            </CardHeader>
            <CardContent className="text-lg leading-relaxed whitespace-pre-line text-foreground/80">{about.origins}</CardContent>
          </Card>
        )}
      </div>

      {about.periods.length > 0 && (
        <div className="mt-16">
          <SubHeading>Etapas</SubHeading>
          <dl className="divide-y divide-border border-y border-border">
            {about.periods.map((p) => (
              <div key={p.id} className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr] sm:gap-6">
                <dt className="font-display text-lg tabular-nums">{p.period}</dt>
                <dd className="leading-relaxed text-foreground/80">
                  {p.summary}
                  {p.pending && <PlaceholderNote className={p.summary ? "ml-2" : undefined} />}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {years.length > 0 && (
        <div className="mt-16">
          <SubHeading>Año por año</SubHeading>
          <div className="space-y-3">
            {years.map(({ key: year, items }) => (
              <YearDetails key={year} year={year} items={items} />
            ))}
          </div>
        </div>
      )}
    </Section>
  );
}
