import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';

// Todo /admin (incluido el ingreso): avisos, tooltips y fuera de los buscadores.
export default function AdminRoot() {
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.append(meta);
    return () => meta.remove();
  }, []);

  return (
    <TooltipProvider delay={300}>
      <Outlet />
      <Toaster position="top-center" />
    </TooltipProvider>
  );
}
