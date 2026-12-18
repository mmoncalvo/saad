import type { SiteContent } from "@shared/types";
import { Section } from "@/components/layout/section";
import { PlaceholderNote } from "@/components/placeholder-note";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ProjectsSection({ projects }: { projects: SiteContent["projects"] }) {
  return (
    <Section id="proyectos" eyebrow="Lo que hacemos" title="Proyectos">
      <ul className="grid gap-6 md:grid-cols-2">
        {projects.map((project) => (
          <li key={project.id}>
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="font-display text-lg leading-snug font-medium">{project.title}</CardTitle>
                {project.status && <Badge variant="secondary" className="font-sans">{project.status}</Badge>}
              </CardHeader>
              <CardContent className="space-y-3 text-[0.95rem] leading-relaxed text-muted-foreground">
                {project.description && <p className="whitespace-pre-line">{project.description}</p>}
                {project.pending && <PlaceholderNote />}
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </Section>
  );
}
