import { Outlet, useRevalidator, useRouteError } from 'react-router-dom';
import { useContentChanges } from '@/socket';
import { useSiteContent } from '@/lib/site-content';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { ScrollToTop } from '@/components/layout/scroll-to-top';
import { Button } from '@/components/ui/button';

// Marco del sitio público (portada y proyectos). Cuando el panel guarda un cambio, el contenido se
// vuelve a pedir en el lugar: la página no se recarga y conserva el scroll y el modo de color.
export function PublicLayout() {
  const { site } = useSiteContent();
  const { revalidate } = useRevalidator();
  useContentChanges(revalidate);

  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader name={site.name} shortName={site.shortName} />
      <Outlet />
      <SiteFooter name={site.name} shortName={site.shortName} />
      <ScrollToTop />
    </div>
  );
}

/** Si no se pudo cargar el contenido (servidor caído, sin conexión). */
export function SiteError() {
  const error = useRouteError();
  const { revalidate, state } = useRevalidator();
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-muted-foreground">{error instanceof Error ? error.message : 'No se pudo cargar el sitio.'}</p>
      <Button variant="outline" onClick={() => revalidate()} disabled={state === 'loading'}>
        Reintentar
      </Button>
    </main>
  );
}
