import { ChevronDown } from "lucide-react";
import type { SiteContent } from "@shared/types";
import { groupConsecutive } from "@/lib/group";
import { Section } from "@/components/layout/section";
import { Markdown } from "@/components/markdown";
import { PlaceholderNote } from "@/components/placeholder-note";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function SubHeading({ children }: { children: React.ReactNode }) {
  return <h3 className="mb-6 font-display text-2xl font-medium">{children}</h3>;
}

export function AboutSection({ about }: { about: SiteContent["about"] }) {
  const years = groupConsecutive(about.history, (i) => i.year);

  return (
    <Section id="quienes-somos" eyebrow="La sociedad" title="Quiénes somos" className="bg-muted/40">
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        {about.intro && <p className="text-xl leading-relaxed text-foreground/90">{about.intro}</p>}
        {about.origins && (
          <Card className="lg:-mt-20">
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
            {years.map(({ key: year, items }) => {
              const pending = items.every((i) => i.pending);
              const titles = items.filter((i) => i.title).map((i) => i.title);
              return (
                <details key={year} className="group rounded-xl border border-border bg-background">
                  <summary className="flex items-center gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden">
                    <span className="w-16 shrink-0 font-display text-2xl tabular-nums">{year}</span>
                    <span className="min-w-0 flex-1 truncate text-muted-foreground">
                      {pending ? <PlaceholderNote /> : titles.join(" · ")}
                    </span>
                    <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                  </summary>
                  <ol className="space-y-8 border-t border-border px-5 py-6 sm:pl-25">
                    {items.map((item) => (
                      <li key={item.id}>
                        {item.date && (
                          <p className="font-sans text-xs font-medium tracking-wide text-muted-foreground uppercase">{item.date}</p>
                        )}
                        {item.title && <h4 className="mt-1 mb-2 font-display text-lg font-medium">{item.title}</h4>}
                        {item.description && <Markdown className="text-foreground/80">{item.description}</Markdown>}
                        {item.pending && !pending && <PlaceholderNote className="mt-2" />}
                      </li>
                    ))}
                  </ol>
                </details>
              );
            })}
          </div>
        </div>
      )}
    </Section>
  );
}
