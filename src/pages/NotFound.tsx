import { Link } from 'react-router-dom';
import { useTitle } from '@/hooks/useTitle';
import { buttonVariants } from '@/components/ui/button';

export default function NotFound() {
  useTitle('Página no encontrada');
  return (
    <main className="flex min-h-[60svh] flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="font-display text-3xl">Página no encontrada</p>
      <p className="text-muted-foreground">La dirección no existe o cambió.</p>
      <Link to="/" className={buttonVariants({ variant: 'outline' })}>
        Ir al inicio
      </Link>
    </main>
  );
}
