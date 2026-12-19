import type { SiteContent } from "@shared/types";
import { Section, SectionHeader } from "@/components/layout/section";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Presentación de la sociedad. Las etapas y la historia año por año están en la línea de tiempo (timeline-section).
export function AboutSection({ about }: { about: SiteContent["about"] }) {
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
    </Section>
  );
}
