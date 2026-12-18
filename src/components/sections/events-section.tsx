import type { SiteContent } from "@shared/types";
import { Section } from "@/components/layout/section";
import { PlaceholderNote } from "@/components/placeholder-note";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const dateFormat = new Intl.DateTimeFormat("es-UY", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function EventsSection({ events }: { events: SiteContent["events"] }) {
  return (
    <Section id="eventos" eyebrow="Agenda" title="Próximos eventos">
      {events.length === 0 ? (
        <p className="text-muted-foreground">No hay eventos programados por ahora.</p>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <li key={event.id}>
              <Card className="h-full">
                <CardHeader>
                  <CardDescription className="font-sans text-xs font-medium tracking-wide uppercase">
                    {event.date ? dateFormat.format(new Date(event.date)) : "Fecha a confirmar"}
                    {event.time && ` · ${event.time}`}
                  </CardDescription>
                  <CardTitle className="font-display text-lg leading-snug font-medium">{event.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-[0.95rem] leading-relaxed text-muted-foreground">
                  {event.location && <p>{event.location}</p>}
                  {event.description && <p className="whitespace-pre-line">{event.description}</p>}
                  {event.pending && <PlaceholderNote />}
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
