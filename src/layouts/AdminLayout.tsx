import { ExternalLink } from 'lucide-react';
import { Outlet, useLocation } from 'react-router-dom';
import type { Overview } from '@shared/types';
import { useFetch } from '@/hooks/useFetch';
import { useContentChanges } from '@/socket';
import { useAuth } from '@/context/AuthContext';
import { AdminBreadcrumb } from '@/components/admin/admin-breadcrumb';
import { AppSidebar } from '@/components/admin/app-sidebar';
import { NavUser } from '@/components/admin/nav-user';
import { ThemeToggle } from '@/components/theme-toggle';
import { buttonVariants } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { SidebarInset, SidebarMenuBadge, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';

function PendingBadge({ pending }: { pending: number }) {
  if (pending === 0) return null;
  return (
    <SidebarMenuBadge
      className="bg-amber-500/15 text-amber-800 dark:text-amber-300"
      title={`${pending} ${pending === 1 ? 'pendiente' : 'pendientes'}`}
    >
      {pending}
    </SidebarMenuBadge>
  );
}

// Marco del panel: barra lateral con los pendientes de cada listado, encabezado y la página.
export default function AdminLayout() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const { data: overview, reload } = useFetch<Overview>('/admin/overview');
  // Los contadores siguen cada cambio guardado, desde este panel o desde otro.
  useContentChanges(reload);

  const badges = Object.fromEntries(
    (overview?.sections ?? []).map(({ kind, pending }) => [kind, <PendingBadge key={kind} pending={pending} />]),
  );

  return (
    <SidebarProvider>
      <AppSidebar badges={badges} footer={user && <NavUser username={user.username} />} />
      <SidebarInset>
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b bg-background/85 px-4 backdrop-blur supports-backdrop-filter:bg-background/70">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-1 data-vertical:h-4 data-vertical:self-center" />
          <AdminBreadcrumb />
          <div className="ml-auto flex items-center gap-1">
            <a href="/" target="_blank" rel="noopener" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
              <ExternalLink />
              <span className="hidden sm:inline">Ver sitio</span>
              <span className="sr-only sm:hidden">Ver sitio</span>
            </a>
            <ThemeToggle />
          </div>
        </header>
        <main key={pathname} className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 md:px-8 md:py-8">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
