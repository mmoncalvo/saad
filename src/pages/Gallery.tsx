import { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useSiteContent } from '@/lib/site-content';
import { GalleryGrid } from '@/components/gallery/gallery-grid';

// Todas las fotos de la galería (/galeria). La portada muestra solo las más recientes.
export default function Gallery() {
  const content = useSiteContent();
  const location = useLocation();
  const navigate = useNavigate();
  // Igual que en un proyecto: volver atrás recupera el scroll de la portada; si se entró directo, lleva a la sección.
  const canGoBack = location.key !== 'default';

  useEffect(() => {
    document.title = `Galería · ${content.site.shortName}`;
  }, [content]);

  return (
    <main className="flex-1">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <Link
          to="/#galeria"
          onClick={(e) => {
            if (!canGoBack) return;
            e.preventDefault();
            navigate(-1);
          }}
          className="mb-10 inline-flex items-center gap-1.5 font-sans text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Inicio
        </Link>
        <header className="mb-12 space-y-3">
          <h1 className="font-display text-3xl leading-tight font-medium sm:text-5xl">Galería</h1>
          <p className="font-serif text-lg text-muted-foreground">
            {content.gallery.length} {content.gallery.length === 1 ? 'foto' : 'fotos'} de las actividades de la sociedad, de la más reciente a la más antigua.
          </p>
        </header>
        <GalleryGrid photos={content.gallery} />
      </div>
    </main>
  );
}
