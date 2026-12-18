import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { PageLoader } from '@/components/page-loader';
import Home from '@/pages/Home';

// El panel se carga aparte: quien visita el sitio nunca lo descarga.
const AdminRoot = lazy(() => import('@/layouts/AdminRoot'));
const AdminLayout = lazy(() => import('@/layouts/AdminLayout'));
const Login = lazy(() => import('@/pages/admin/Login'));
const Overview = lazy(() => import('@/pages/admin/Overview'));
const Settings = lazy(() => import('@/pages/admin/Settings'));
const EntityPage = lazy(() => import('@/pages/admin/EntityPage'));
const Contact = lazy(() => import('@/pages/admin/Contact'));
const Users = lazy(() => import('@/pages/admin/Users'));
const Account = lazy(() => import('@/pages/admin/Account'));
const NotFound = lazy(() => import('@/pages/NotFound'));

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const { pathname } = useLocation();
  if (isLoading) return <PageLoader />;
  return user ? <>{children}</> : <Navigate to={`/admin/login?next=${encodeURIComponent(pathname)}`} replace />;
}

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route index element={<Home />} />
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
              path="historia"
              element={<EntityPage key="history" kind="history" title="Historia" description="Línea de tiempo de Quiénes somos, en el orden que definas." />}
            />
            <Route
              path="proyectos"
              element={<EntityPage key="projects" kind="projects" title="Proyectos" description="Iniciativas de la sociedad, en el orden en que se muestran en el sitio." />}
            />
            <Route
              path="autoridades"
              element={<EntityPage key="authorities" kind="authorities" title="Autoridades" description="Comisión directiva, en el orden en que se muestra." />}
            />
            <Route path="contacto" element={<Contact />} />
            <Route path="usuarios" element={<Users />} />
            <Route path="cuenta" element={<Account />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
