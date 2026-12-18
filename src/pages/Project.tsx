import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import type { SiteContent } from '@shared/types';
import { useFetch } from '@/hooks/useFetch';
import { useContentChanges } from '@/socket';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { Markdown } from '@/components/markdown';
import { PageLoader } from '@/components/page-loader';
import { PlaceholderNote } from '@/components/placeholder-note';
import { Button } from '@/components/ui/button';
import NotFound from '@/pages/NotFound';

// Página propia de un proyecto con texto completo (/proyectos/:slug). Se actualiza sola, como la portada.
export default function Project() {
  const { slug } = useParams();
  const { data: content, error, reload } = useFetch<SiteContent>('/content');
  useContentChanges(reload);
  const project = content?.projects.find((p) => p.slug === slug && p.body);

  // Al entrar desde la portada, la página arranca arriba de todo.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    if (!content || !project) return;
    document.title = `${project.title} · ${content.site.shortName}`;
    document.querySelector('meta[name="description"]')?.setAttribute('content', project.summary || content.site.description);
  }, [content, project]);

  if (!content) {
    return error ? (
      <main className="flex min-h-svh flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-muted-foreground">{error}</p>
        <Button variant="outline" onClick={reload}>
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
      {project ? (
        <main className="flex-1 font-serif">
          <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
            <a
              href="/#proyectos"
              className="mb-10 inline-flex items-center gap-1.5 font-sans text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="size-4" /> Proyectos
            </a>
            <header className="mb-10 space-y-4">
              <h1 className="font-display text-3xl leading-tight font-medium text-balance sm:text-5xl">{project.title}</h1>
              {project.summary && <p className="text-xl leading-relaxed text-foreground/85">{project.summary}</p>}
              {project.pending && <PlaceholderNote>Proyecto en desarrollo: falta completar el contenido</PlaceholderNote>}
            </header>
            <Markdown className="text-lg text-foreground/85">{project.body}</Markdown>
          </article>
        </main>
      ) : (
        <NotFound />
      )}
      <SiteFooter name={site.name} shortName={site.shortName} />
    </div>
  );
}
