import { useEffect } from 'react';
import { useSiteContent } from '@/lib/site-content';
import { Hero } from '@/components/sections/hero';
import { EventsSection } from '@/components/sections/events-section';
import { AboutSection } from '@/components/sections/about-section';
import { TimelineSection } from '@/components/sections/timeline-section';
import { ProjectsSection } from '@/components/sections/projects-section';
import { AuthoritiesSection } from '@/components/sections/authorities-section';
import { ContactSection } from '@/components/sections/contact-section';
import { GallerySection } from '@/components/sections/gallery-section';

// Todo el sitio es una página. El contenido llega del loader de la ruta (ver router.tsx).
export default function Home() {
  const content = useSiteContent();

  useEffect(() => {
    document.title = `${content.site.name} (${content.site.shortName})`;
    document.querySelector('meta[name="description"]')?.setAttribute('content', content.site.description);
  }, [content]);

  return (
    <main className="flex-1 font-serif">
      <Hero site={content.site} />
      <EventsSection events={content.events} />
      <AboutSection about={content.about} />
      <TimelineSection about={content.about} />
      <AuthoritiesSection authorities={content.authorities} />
      <ProjectsSection projects={content.projects} links={content.links} />
      <GallerySection photos={content.gallery} />
      <ContactSection contact={content.contact} />
    </main>
  );
}
