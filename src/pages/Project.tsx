import { useEffect } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useSiteContent } from '@/lib/site-content';
import { Markdown } from '@/components/markdown';
import { PlaceholderNote } from '@/components/placeholder-note';
import NotFound from '@/pages/NotFound';

// Página propia de un proyecto con texto completo (/proyectos/:slug). Usa el mismo contenido que la portada.
export default function Project() {
  const { slug } = useParams();
  const content = useSiteContent();
  const project = content.projects.find((p) => p.slug === slug && p.body);

  // "← Proyectos" es volver atrás: la portada recupera su scroll (ScrollRestoration). Si se entró
  // directo a esta página no hay historial del sitio, y el enlace lleva a la sección Proyectos.
  const location = useLocation();
  const navigate = useNavigate();
  const canGoBack = location.key !== 'default';

  useEffect(() => {
    if (!project) return;
    document.title = `${project.title} · ${content.site.shortName}`;
    document.querySelector('meta[name="description"]')?.setAttribute('content', project.summary || content.site.description);
  }, [content, project]);

  if (!project) return <NotFound />;

  return (
    <main className="flex-1 font-serif">
      <article className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <Link
          to="/#proyectos"
          onClick={(e) => {
            if (!canGoBack) return;
            e.preventDefault();
            navigate(-1);
          }}
          className="mb-10 inline-flex items-center gap-1.5 font-sans text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Proyectos
        </Link>
        <header className="mb-10 space-y-4">
          <h1 className="max-w-4xl font-display text-3xl leading-tight font-medium text-balance sm:text-5xl">{project.title}</h1>
          {project.summary && <p className="text-xl leading-relaxed text-foreground/85">{project.summary}</p>}
          {project.pending && <PlaceholderNote>Proyecto en desarrollo: falta completar el contenido</PlaceholderNote>}
        </header>
        <Markdown className="text-lg text-foreground/85">{project.body}</Markdown>
      </article>
    </main>
  );
}
