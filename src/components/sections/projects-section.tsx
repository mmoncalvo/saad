import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { SiteContent } from "@shared/types";
import { groupConsecutive } from "@/lib/group";
import { Section } from "@/components/layout/section";
import { PlaceholderNote } from "@/components/placeholder-note";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export function ProjectsSection({ projects, links }: { projects: SiteContent["projects"]; links: SiteContent["links"] }) {
  return (
    <Section id="proyectos" eyebrow="Lo que hacemos" title="Proyectos en desarrollo" className="bg-muted/40">
      <ul className="grid gap-6 lg:grid-cols-3">
        {projects.map((project) => (
          <li key={project.id}>
            <Card className="h-full">
              <CardHeader className="gap-3">
                <CardTitle className="font-display text-xl leading-snug font-medium">{project.title}</CardTitle>
              </CardHeader>
              <CardContent className="flex-1 space-y-3 text-[0.95rem] leading-relaxed text-muted-foreground">
                {project.summary && <p className="whitespace-pre-line">{project.summary}</p>}
                {project.pending && <PlaceholderNote />}
              </CardContent>
              {project.body && (
                <CardFooter>
                  <Link
                    to={`/proyectos/${project.slug}`}
                    className="inline-flex items-center gap-1.5 font-sans text-sm font-medium text-primary underline-offset-4 hover:underline"
                  >
                    Leer más <ArrowRight className="size-4" />
                  </Link>
                </CardFooter>
              )}
            </Card>
          </li>
        ))}
      </ul>

      {links.length > 0 && (
        <div className="mt-14 grid gap-10 md:grid-cols-2">
          {groupConsecutive(links, (i) => i.group).map(({ key: group, items }) => (
            <section key={group} aria-label={group}>
              <h3 className="mb-4 font-display text-xl font-medium">{group}</h3>
              <ul className="space-y-4">
                {items.map((l) => (
                  <li key={l.id}>
                    <a
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-start gap-1 font-medium underline-offset-4 hover:underline"
                    >
                      {l.label}
                      <ArrowUpRight className="mt-1 size-4 shrink-0 text-muted-foreground" />
                    </a>
                    {l.description && <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{l.description}</p>}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </Section>
  );
}
