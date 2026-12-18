import { useState, useTransition } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Loader2 } from 'lucide-react';
import { loginSchema } from '@shared/schemas';
import type { Session } from '@shared/types';
import { api } from '@/api';
import { useAuth } from '@/context/AuthContext';
import { useTitle } from '@/hooks/useTitle';
import { SaadLogo } from '@/components/brand/saad-logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

// Solo vuelve a rutas del panel (nunca a otro sitio).
function safeNext(next: string | null) {
  return next?.startsWith('/admin') && !next.startsWith('/admin/login') ? next : '/admin';
}

export default function Login() {
  useTitle('Ingresar', { admin: true });
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  // Validación en vivo: cada campo muestra su error una vez tocado, o al intentar ingresar.
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Set<string>>(() => new Set());
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [pending, startTransition] = useTransition();

  // Con sesión, directo al panel.
  if (user) return <Navigate to={safeNext(params.get('next'))} replace />;

  function readForm(form: HTMLFormElement) {
    const data = new FormData(form);
    return { username: String(data.get('username') ?? ''), password: String(data.get('password') ?? '') };
  }

  function validate(form: HTMLFormElement) {
    const result = loginSchema.safeParse(readForm(form));
    const found: Record<string, string> = {};
    if (!result.success) for (const issue of result.error.issues) found[String(issue.path[0])] ??= issue.message;
    setFieldErrors(found);
    return found;
  }

  function onFieldEvent(e: React.FormEvent<HTMLFormElement>) {
    const name = (e.target as unknown as HTMLInputElement).name;
    if (name !== 'username' && name !== 'password') return;
    setError(null);
    setTouched((t) => (t.has(name) ? t : new Set(t).add(name)));
    validate(e.currentTarget);
  }

  const fieldError = (name: string) => (submitted || touched.has(name) ? fieldErrors[name] : undefined);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
    const found = validate(e.currentTarget);
    const first = Object.keys(found)[0];
    if (first) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    const credentials = readForm(e.currentTarget);
    startTransition(async () => {
      try {
        const session = await api<Session>('/auth/login', {
          method: 'POST',
          body: credentials,
        });
        signIn(session);
        navigate(safeNext(params.get('next')), { replace: true });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'No se pudo ingresar.');
      }
    });
  }

  return (
    <main className="relative flex min-h-svh flex-1 flex-col items-center justify-center gap-6 bg-muted/40 p-4">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="flex flex-col items-center gap-3 text-center">
        <SaadLogo title="SAAD" className="h-16 text-foreground" />
        <p className="text-sm text-muted-foreground">Sociedad Amigos de la Astronomía de Dolores</p>
      </div>

      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-lg">Panel de administración</CardTitle>
          <CardDescription>Ingresá para editar el contenido del sitio.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} onChange={onFieldEvent} onBlur={onFieldEvent} noValidate>
            <FieldGroup>
              <Field data-invalid={error || fieldError('username') ? true : undefined}>
                <FieldLabel htmlFor="username">Usuario</FieldLabel>
                <Input
                  id="username"
                  name="username"
                  autoComplete="username"
                  required
                  autoFocus
                  aria-invalid={error || fieldError('username') ? true : undefined}
                />
                {fieldError('username') && <FieldError>{fieldError('username')}</FieldError>}
              </Field>
              <Field data-invalid={error || fieldError('password') ? true : undefined}>
                <FieldLabel htmlFor="password">Contraseña</FieldLabel>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    className="pr-9"
                    aria-invalid={error || fieldError('password') ? true : undefined}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    className="absolute top-1/2 right-1.5 -translate-y-1/2 text-muted-foreground"
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((v) => !v)}
                  >
                    {showPassword ? <EyeOff /> : <Eye />}
                  </Button>
                </div>
                {fieldError('password') && <FieldError>{fieldError('password')}</FieldError>}
                {error && <FieldError role="alert">{error}</FieldError>}
              </Field>
              <Button type="submit" size="lg" disabled={pending}>
                {pending && <Loader2 className="animate-spin" />}
                {pending ? 'Ingresando…' : 'Ingresar'}
              </Button>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>

      <Link to="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Volver al sitio
      </Link>
    </main>
  );
}
