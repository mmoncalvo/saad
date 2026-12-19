import { useEffect, useState, useTransition } from "react";
import { useSearchParams } from "react-router-dom";
import { MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { newUserFields, userEditFields } from "@shared/entities";
import { newUserSchema, userUpdateSchema } from "@shared/schemas";
import type { AdminUser, UserUpdateResult } from "@shared/types";
import { api } from "@/api";
import { useAuth } from "@/context/AuthContext";
import { useFetch } from "@/hooks/useFetch";
import { useTitle } from "@/hooks/useTitle";
import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { EntityForm, type FormPayload } from "@/components/admin/entity-form";
import { PageHeader } from "@/components/admin/page-header";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";

// Para cambiar una contraseña o agregar un usuario se pide la de quien edita (el servidor lo vuelve a comprobar).
const ownUserSchema = userUpdateSchema.refine((d) => !d.password || d.currentPassword, {
  path: ["currentPassword"],
  message: "Obligatoria para cambiar tu contraseña",
});
const otherUserSchema = userUpdateSchema.refine((d) => !d.password || d.currentPassword, {
  path: ["currentPassword"],
  message: "Ingresá tu contraseña para confirmar",
});
const createUserSchema = newUserSchema.refine((d) => d.currentPassword, {
  path: ["currentPassword"],
  message: "Ingresá tu contraseña para confirmar",
});

const dateFormat = new Intl.DateTimeFormat("es-UY", { dateStyle: "medium", timeZone: "America/Montevideo" });

type Editing = { mode: "new" } | { mode: "edit"; user: AdminUser };

// Usuarios del panel, con el mismo patrón que los listados de contenido: cada fila abre un panel lateral
// para editarla (usuario y contraseña) y se elimina desde el menú de la fila, con confirmación.
// /admin/usuarios?editar=yo abre directamente el propio usuario.
export default function Users() {
  useTitle("Usuarios", { admin: true });
  const { user: me, signIn } = useAuth();
  const { data: users, reload } = useFetch<AdminUser[]>("/admin/users");
  const [searchParams, setSearchParams] = useSearchParams();

  // Se guarda el último elemento aparte del "abierto" para que el contenido no desaparezca durante la animación de cierre.
  const [editing, setEditing] = useState<Editing>({ mode: "new" });
  const [sheetOpen, setSheetOpen] = useState(false);
  const [deleting, setDeleting] = useState<AdminUser | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, startTransition] = useTransition();

  const openEditor = (next: Editing) => {
    setEditing(next);
    setSheetOpen(true);
  };
  const closeEditor = () => setSheetOpen(false);

  useEffect(() => {
    if (searchParams.get("editar") !== "yo" || !users || !me) return;
    const own = users.find((u) => u.id === me.id);
    if (own) openEditor({ mode: "edit", user: own });
    setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams, users, me]);

  if (!users || !me) return <AdminPageSkeleton />;

  const isSelf = editing.mode === "edit" && editing.user.id === me.id;

  async function save(data: FormPayload) {
    if (editing.mode === "new") {
      const user = await api<AdminUser>("/admin/users", { method: "POST", body: data });
      reload();
      return `Usuario ${user.username} creado.`;
    }
    const result = await api<UserUpdateResult>(`/admin/users/${editing.user.id}`, { method: "PUT", body: data });
    // La propia sesión sigue abierta con el token nuevo; las demás quedan cerradas.
    if (result.token) signIn({ token: result.token, user: result.user });
    reload();
    if (!result.passwordChanged) return "Cambios guardados.";
    return result.token
      ? "Contraseña cambiada. Se cerraron tus sesiones en otros dispositivos."
      : `Contraseña cambiada. Se cerraron las sesiones de ${result.user.username}.`;
  }

  function remove(user: AdminUser) {
    startTransition(async () => {
      try {
        await api(`/admin/users/${user.id}`, { method: "DELETE" });
        toast.success("Usuario eliminado.");
        setConfirmOpen(false);
        reload();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "No se pudo eliminar.");
      }
    });
  }

  const addButton = (
    <Button onClick={() => openEditor({ mode: "new" })}>
      <Plus /> Agregar
    </Button>
  );

  return (
    <>
      <PageHeader title="Usuarios" description="Personas que pueden entrar a este panel. Todas tienen los mismos permisos." />

      <Card className="gap-0 pb-0">
        <CardHeader className="border-b pb-4">
          <CardDescription>
            {users.length} {users.length === 1 ? "usuario" : "usuarios"}
          </CardDescription>
          <CardAction>{addButton}</CardAction>
        </CardHeader>
        <CardContent className="px-0">
          <ul className="divide-y">
            {users.map((u) => {
              const own = u.id === me.id;
              return (
                <li key={u.id} className="flex items-center gap-3 px-(--card-spacing) py-3 transition-colors hover:bg-muted/40">
                  <Avatar className="size-11 rounded-lg">
                    <AvatarFallback className="rounded-lg text-xs">{u.username.slice(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <button
                    type="button"
                    onClick={() => openEditor({ mode: "edit", user: u })}
                    className="min-w-0 flex-1 rounded-md text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="max-w-full truncate font-medium">{u.username}</span>
                      {own && (
                        <Badge
                          variant="outline"
                          className="h-4 gap-1 border-emerald-600/40 bg-emerald-500/15 px-1.5 text-[0.65rem] font-semibold text-emerald-700 dark:text-emerald-300"
                        >
                          <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden />
                          conectado
                        </Badge>
                      )}
                    </span>
                    <span className="block truncate text-sm text-muted-foreground">
                      Alta: {dateFormat.format(new Date(u.createdAt))}
                    </span>
                  </button>
                  <DropdownMenu>
                    <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`Acciones para ${u.username}`} />}>
                      <MoreHorizontal />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="min-w-40">
                      <DropdownMenuItem onClick={() => openEditor({ mode: "edit", user: u })}>
                        <Pencil /> Editar
                      </DropdownMenuItem>
                      {/* No se puede eliminar el propio usuario (el servidor también lo impide). */}
                      {!own && (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            variant="destructive"
                            onClick={() => {
                              setDeleting(u);
                              setConfirmOpen(true);
                            }}
                          >
                            <Trash2 /> Eliminar
                          </DropdownMenuItem>
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="w-full gap-0 data-[side=right]:sm:max-w-lg">
          <SheetHeader className="border-b">
            <SheetTitle>{editing.mode === "new" ? "Nuevo usuario" : isSelf ? "Tu usuario" : "Editar usuario"}</SheetTitle>
            <SheetDescription>
              {editing.mode === "new"
                ? "Va a poder entrar al panel y editar todo el contenido."
                : "Al cambiar la contraseña se cierran sus sesiones abiertas en otros dispositivos."}
            </SheetDescription>
          </SheetHeader>
          <EntityForm
            layout="panel"
            className="pt-4"
            key={sheetOpen ? (editing.mode === "new" ? "new" : editing.user.id) : "closed"}
            idPrefix={`user-${editing.mode === "new" ? "new" : editing.user.id}`}
            fields={editing.mode === "new" ? newUserFields : userEditFields(isSelf)}
            schema={editing.mode === "new" ? createUserSchema : isSelf ? ownUserSchema : otherUserSchema}
            values={editing.mode === "edit" ? { username: editing.user.username } : undefined}
            action={save}
            submitLabel={editing.mode === "new" ? "Agregar" : "Guardar cambios"}
            onSuccess={closeEditor}
            secondaryAction={
              <Button type="button" variant="outline" onClick={closeEditor}>
                Cancelar
              </Button>
            }
          />
        </SheetContent>
      </Sheet>

      <ConfirmDelete
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={`¿Eliminar a ${deleting?.username ?? ""}?`}
        description="No va a poder volver a entrar al panel. Esta acción no se puede deshacer."
        pending={busy}
        onConfirm={() => deleting && remove(deleting)}
      />
    </>
  );
}
