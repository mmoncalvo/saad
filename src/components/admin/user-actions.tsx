import { useState, useTransition } from "react";
import { Trash2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { newUserFields } from "@shared/entities";
import { api } from "@/api";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ConfirmDelete } from "./confirm-delete";
import { EntityForm } from "./entity-form";

export function NewUserButton({ onCreated }: { onCreated: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <UserPlus /> Nuevo usuario
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="gap-0 p-0 sm:max-w-md">
          <DialogHeader className="border-b p-4">
            <DialogTitle>Nuevo usuario</DialogTitle>
            <DialogDescription>Va a poder entrar al panel y editar todo el contenido.</DialogDescription>
          </DialogHeader>
          <EntityForm
            key={String(open)}
            layout="panel"
            className="pt-4"
            idPrefix="new-user"
            submitLabel="Crear usuario"
            action={async (data) => {
              const user = await api<{ username: string }>("/admin/users", { method: "POST", body: data });
              return `Usuario ${user.username} creado.`;
            }}
            onSuccess={() => {
              setOpen(false);
              onCreated();
            }}
            secondaryAction={
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancelar
              </Button>
            }
            fields={newUserFields}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}

export function DeleteUserButton({ id, username, onDeleted }: { id: string; username: string; onDeleted: () => void }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  return (
    <>
      <Tooltip>
        <TooltipTrigger
          render={
            <Button variant="ghost" size="icon-sm" aria-label={`Eliminar a ${username}`} onClick={() => setOpen(true)} />
          }
        >
          <Trash2 />
        </TooltipTrigger>
        <TooltipContent>Eliminar</TooltipContent>
      </Tooltip>
      <ConfirmDelete
        open={open}
        onOpenChange={setOpen}
        title={`¿Eliminar a ${username}?`}
        description="No va a poder volver a entrar al panel. Esta acción no se puede deshacer."
        pending={pending}
        onConfirm={() =>
          startTransition(async () => {
            try {
              await api(`/admin/users/${id}`, { method: "DELETE" });
              toast.success("Usuario eliminado.");
              setOpen(false);
              onDeleted();
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "No se pudo eliminar.");
            }
          })
        }
      />
    </>
  );
}
