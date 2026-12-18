import { Loader2 } from 'lucide-react';

/** Mientras carga una página (o la sesión). */
export function PageLoader() {
  return (
    <div className="flex min-h-[50svh] flex-1 items-center justify-center text-muted-foreground" aria-busy="true">
      <Loader2 className="size-6 animate-spin" aria-label="Cargando" />
    </div>
  );
}
