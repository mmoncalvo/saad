import { Suspense } from 'react';
import { Outlet, ScrollRestoration } from 'react-router-dom';
import { PageLoader } from '@/components/page-loader';

// Raíz de todas las rutas. ScrollRestoration (de React Router): al ir a otra página arranca arriba
// (o en el ancla, /#eventos) y al volver atrás recupera la posición exacta de esa entrada del historial.
export function RootLayout() {
  return (
    <>
      <Suspense fallback={<PageLoader />}>
        <Outlet />
      </Suspense>
      <ScrollRestoration />
    </>
  );
}
