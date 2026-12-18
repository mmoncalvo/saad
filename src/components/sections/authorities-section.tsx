import type { SiteContent } from "@shared/types";
import { Section } from "@/components/layout/section";
import { PlaceholderNote } from "@/components/placeholder-note";

export function AuthoritiesSection({ authorities }: { authorities: SiteContent["authorities"] }) {
  return (
    <Section id="autoridades" eyebrow="Comisión directiva" title="Autoridades" className="bg-muted/40">
      <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
        {authorities.map((a) => (
          <div key={a.id} className="border-t border-border pt-4">
            <dt className="font-sans text-xs font-medium tracking-wide text-muted-foreground uppercase">{a.role}</dt>
            <dd className="mt-1 font-display text-lg">{a.name}</dd>
            {a.pending && <PlaceholderNote className="mt-2" />}
          </div>
        ))}
      </dl>
    </Section>
  );
}
