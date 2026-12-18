import { useCallback, useEffect, useState } from 'react';
import type { SiteContent } from '@shared/types';
import { api } from '@/api';
import { useContentChanges } from '@/socket';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { Hero } from '@/components/sections/hero';
import { EventsSection } from '@/components/sections/events-section';
import { AboutSection } from '@/components/sections/about-section';
import { ProjectsSection } from '@/components/sections/projects-section';
import { AuthoritiesSection } from '@/components/sections/authorities-section';
import { ContactSection } from '@/components/sections/contact-section';
import { PageLoader } from '@/components/page-loader';
import { Button } from '@/components/ui/button';

// Todo el sitio es una página. Cuando el panel guarda un cambio, el contenido se recarga en el lugar
// (conserva el scroll y el modo de color).
export default function Home() {
  const [content, setContent] = useState<SiteContent | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    api<SiteContent>('/content')
      .then((data) => {
        setContent(data);
        console.log("🚀 ~ Home ~ data:", data)
        setError(null);
      })
      .catch((err: Error) => setError(err.message));
  }, []);

  useEffect(load, [load]);
  useContentChanges(load);

  useEffect(() => {
    if (!content) return;
    document.title = `${content.site.name} (${content.site.shortName})`;
    document.querySelector('meta[name="description"]')?.setAttribute('content', content.site.description);
  }, [content]);

  // Si se llega con un ancla (/#eventos), se baja hasta ahí cuando las secciones ya existen.
  const loaded = !!content;
  useEffect(() => {
    if (loaded && window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, [loaded]);

  if (!content) {
    return error ? (
      <main className="flex min-h-svh flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-muted-foreground">{error}</p>
        <Button variant="outline" onClick={load}>
          Reintentar
        </Button>
      </main>
    ) : (
      <PageLoader />
    );
  }

  const { site } = content;
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader name={site.name} shortName={site.shortName} />
      <main className="flex-1 font-serif">
        <Hero site={site} />
        <EventsSection events={content.events} />
        <AboutSection about={content.about} />
        <AuthoritiesSection authorities={content.authorities} />
        <ProjectsSection projects={content.projects} links={content.links} />
        <ContactSection contact={content.contact} />
      </main>
      <SiteFooter name={site.name} shortName={site.shortName} />
    </div>
  );
}
