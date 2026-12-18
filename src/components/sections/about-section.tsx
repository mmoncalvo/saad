import type { SiteContent } from "@shared/types";
import { Section } from "@/components/layout/section";
import { PlaceholderNote } from "@/components/placeholder-note";

export function AboutSection({ about }: { about: SiteContent["about"] }) {
  return (
    <Section id="quienes-somos" eyebrow="La sociedad" title="Quiénes somos" className="bg-muted/40">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-4 text-lg leading-relaxed whitespace-pre-line text-foreground/85">
          {about.intro && <p>{about.intro}</p>}
          {about.mission && <p>{about.mission}</p>}
        </div>

        <ol className="relative space-y-8 border-l border-border pl-6">
          {about.history.map((entry) => (
            <li key={entry.id} className="relative">
              <span className="absolute -left-[1.85rem] top-1.5 size-3 rounded-full bg-primary ring-4 ring-background" />
              <p className="font-sans text-sm font-semibold tabular-nums text-muted-foreground">{entry.period}</p>
              <h3 className="mt-1 font-display text-base font-semibold">{entry.title}</h3>
              {entry.description && (
                <p className="mt-1 leading-relaxed whitespace-pre-line text-muted-foreground">{entry.description}</p>
              )}
              {entry.pending && <PlaceholderNote className="mt-2" />}
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
