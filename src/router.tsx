import { lazy } from 'react';
import { createBrowserRouter, createRoutesFromElements, Navigate, Route, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { PageLoader } from '@/components/page-loader';
import { RootLayout } from '@/layouts/RootLayout';
import { PublicLayout, SiteError } from '@/layouts/PublicLayout';
import { siteContentLoader, shouldRevalidateSiteContent } from '@/lib/site-content';
import Home from '@/pages/Home';

// Rutas de la app con el router de datos de React Router: el contenido del sitio se carga con un
// loader antes de mostrar la página, así <ScrollRestoration /> puede restaurar el scroll al volver.

// El panel se carga aparte: quien visita el sitio nunca lo descarga.
const AdminRoot = lazy(() => import('@/layouts/AdminRoot'));
const AdminLayout = lazy(() => import('@/layouts/AdminLayout'));
const Login = lazy(() => import('@/pages/admin/Login'));
const Overview = lazy(() => import('@/pages/admin/Overview'));
const Settings = lazy(() => import('@/pages/admin/Settings'));
const EntityPage = lazy(() => import('@/pages/admin/EntityPage'));
const Contact = lazy(() => import('@/pages/admin/Contact'));
const Users = lazy(() => import('@/pages/admin/Users'));
const NotFound = lazy(() => import('@/pages/NotFound'));

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const { pathname } = useLocation();
  if (isLoading) return <PageLoader />;
  return user ? <>{children}</> : <Navigate to={`/admin/login?next=${encodeURIComponent(pathname)}`} replace />;
}

export const router = createBrowserRouter(
  createRoutesFromElements(
    <Route element={<RootLayout />} hydrateFallbackElement={<PageLoader />}>
      {/* Sitio público: portada y páginas de proyectos comparten el contenido cargado una sola vez. */}
      <Route
        id="site"
        element={<PublicLayout />}
        loader={siteContentLoader}
        shouldRevalidate={shouldRevalidateSiteContent}
        errorElement={<SiteError />}
      >
        <Route index element={<Home />} />
        <Route path="proyectos/:slug" lazy={() => import('@/pages/Project').then((m) => ({ Component: m.default }))} />
        <Route path="galeria" lazy={() => import('@/pages/Gallery').then((m) => ({ Component: m.default }))} />
      </Route>
      <Route path="admin" element={<AdminRoot />}>
        <Route path="login" element={<Login />} />
        <Route element={<RequireAuth><AdminLayout /></RequireAuth>}>
          <Route index element={<Overview />} />
          <Route path="sitio" element={<Settings />} />
          <Route
            path="eventos"
            element={<EntityPage key="events" kind="events" title="Eventos" description="Se ordenan por fecha; los que no tienen fecha van al final." />}
          />
          <Route
            path="etapas"
            element={<EntityPage key="periods" kind="periods" title="Etapas" description="Cuadro de períodos de Quiénes somos, en el orden en que se muestra." />}
          />
          <Route
            path="historia"
            element={<EntityPage key="history" kind="history" title="Historia" description="Hitos año por año. Los hitos seguidos del mismo año se agrupan en el sitio." />}
          />
          <Route
            path="autoridades"
            element={<EntityPage key="authorities" kind="authorities" title="Autoridades y miembros" description="Los integrantes seguidos del mismo grupo se muestran juntos, en este orden." />}
          />
          <Route
            path="proyectos"
            element={<EntityPage key="projects" kind="projects" title="Proyectos" description="Tarjetas de la sección Proyectos; con texto completo tienen página propia." />}
          />
          <Route
            path="galeria"
            element={<EntityPage key="gallery" kind="gallery" title="Galería" description="Fotos de la sección Galería, de la más nueva a la más vieja; la portada muestra las seis primeras." />}
          />
          <Route
            path="enlaces"
            element={<EntityPage key="links" kind="links" title="Enlaces" description="Proyectos asociados y entidades relacionadas, al pie de la sección Proyectos." />}
          />
          <Route path="contacto" element={<Contact />} />
          <Route path="usuarios" element={<Users />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Route>,
  ),
);
