import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, History, Images, KeyRound, ListOrdered, Mail, Settings2, Telescope, TriangleAlert, UsersRound } from "lucide-react";
import { PageHeader } from "@/components/admin/page-header";
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { entityConfig } from "@shared/entities";
import type { Overview as OverviewData } from "@shared/types";
import { useAuth } from "@/context/AuthContext";
import { useFetch } from "@/hooks/useFetch";
import { useTitle } from "@/hooks/useTitle";
import { useContentChanges } from "@/socket";
import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton";

const sections = {
  events: { href: "/admin/eventos", icon: CalendarDays },
  periods: { href: "/admin/etapas", icon: ListOrdered },
  history: { href: "/admin/historia", icon: History },
  authorities: { href: "/admin/autoridades", icon: UsersRound },
  projects: { href: "/admin/proyectos", icon: Telescope },
  gallery: { href: "/admin/galeria", icon: Images },
} as const;

export default function Overview() {
  useTitle("Resumen", { admin: true });
  const { user } = useAuth();
  const { data, reload } = useFetch<OverviewData>("/admin/overview");
  useContentChanges(reload);
  if (!data || !user) return <AdminPageSkeleton />;
  const { sections: overview, defaultPassword } = data;
  const totalPending = overview.reduce((sum, o) => sum + o.pending, 0);

  return (
    <>
      <PageHeader
        title={`Hola, ${user.username}`}
        description={
          totalPending > 0
            ? `Hay ${totalPending} ${totalPending === 1 ? "elemento marcado" : "elementos marcados"} como pendiente en el sitio.`
            : "Todo el contenido publicado está completo."
        }
      />

      {defaultPassword && (
        <Alert className="mb-6 border-amber-500/50 bg-amber-500/10 text-amber-900 dark:text-amber-200">
          <TriangleAlert />
          <AlertTitle>Seguís usando la contraseña inicial</AlertTitle>
          <AlertDescription className="text-amber-900/80 dark:text-amber-200/80">
            Cambiala antes de publicar el sitio.
          </AlertDescription>
          <AlertAction>
            <Link to="/admin/usuarios?editar=yo" className={buttonVariants({ variant: "outline", size: "sm" })}>
              <KeyRound /> Cambiar
            </Link>
          </AlertAction>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {overview.map(({ kind, total, pending }) => {
          const { href, icon: Icon } = sections[kind];
          return (
            <Link
              key={kind}
              to={href}
              className="group rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Card className="h-full transition-colors group-hover:bg-muted/40">
                <CardHeader>
                  <CardDescription>{entityConfig[kind].plural}</CardDescription>
                  <CardTitle className="text-3xl font-semibold tabular-nums">{total}</CardTitle>
                  <CardAction>
                    <span className="flex size-10 items-center justify-center rounded-lg bg-muted text-foreground/80 ring-1 ring-border transition-colors group-hover:text-foreground dark:bg-primary/10 dark:text-primary dark:ring-0 dark:group-hover:bg-primary/15">
                      <Icon className="size-5" aria-hidden />
                    </span>
                  </CardAction>
                </CardHeader>
                <CardContent className="mt-auto text-sm">
                  {pending > 0 ? (
                    <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-300">
                      <span className="size-1.5 rounded-full bg-current" aria-hidden />
                      {pending} {pending === 1 ? "pendiente" : "pendientes"}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden />
                      Completo
                    </span>
                  )}
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <QuickLink
          href="/admin/sitio"
          icon={Settings2}
          title="Datos generales"
          description="Nombre, frase del inicio y textos de Quiénes somos."
        />
        <QuickLink
          href="/admin/contacto"
          icon={Mail}
          title="Contacto y redes"
          description="Correo, teléfono, dirección y enlaces a redes sociales."
        />
      </div>
    </>
  );
}

function QuickLink({
  href,
  icon: Icon,
  title,
  description,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
}) {
  return (
    <Link to={href} className="group rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
      <Card size="sm" className="transition-colors group-hover:bg-muted/40">
        <CardContent className="flex items-center gap-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
            <Icon className="size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-medium">{title}</span>
            <span className="block truncate text-sm text-muted-foreground">{description}</span>
          </span>
          <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
        </CardContent>
      </Card>
    </Link>
  );
}
