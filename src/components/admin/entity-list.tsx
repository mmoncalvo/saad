import { useState, useTransition } from "react";
import { api } from "@/api";
import { ArrowDown, ArrowUp, CalendarDays, Globe, History, Images, Link2, ListOrdered, MoreHorizontal, Pencil, Plus, Telescope, Trash2, UsersRound } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { entityConfig, type EntityKind } from "@shared/entities";
import { entitySchemas } from "@shared/schemas";
import { cn } from "@/lib/utils";
import { mediaUrl } from "@/lib/media";
import { ConfirmDelete } from "./confirm-delete";
import { EntityForm, type FormPayload, type FormValues } from "./entity-form";

export type Item = FormValues & { id: string };

const icons = {
  events: CalendarDays,
  periods: ListOrdered,
  history: History,
  authorities: UsersRound,
  projects: Telescope,
  gallery: Images,
  links: Link2,
  socials: Globe,
};

const monthFormat = new Intl.DateTimeFormat("es", { month: "short", timeZone: "UTC" });
const longDateFormat = new Intl.DateTimeFormat("es", { weekday: "short", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const text = (value: unknown) => (value == null ? "" : String(value));

/** Línea secundaria de cada fila, según el tipo de contenido. */
function subtitle(kind: EntityKind, item: Item) {
  switch (kind) {
    case "events": {
      const date = item.date ? longDateFormat.format(new Date(`${item.date}T00:00:00Z`)) : "Fecha a confirmar";
      return [date, text(item.time), text(item.location)].filter(Boolean).join(" · ");
    }
    case "periods":
      return text(item.summary);
    case "history":
      return [text(item.date), text(item.title) && text(item.description)].filter(Boolean).join(" · ");
    case "authorities":
      return [text(item.group), text(item.role)].filter(Boolean).join(" · ");
    case "projects":
      return text(item.summary);
    case "gallery":
      return item.date ? longDateFormat.format(new Date(`${item.date}T00:00:00Z`)) : "Fecha a confirmar";
    case "links":
      return [text(item.group), text(item.url)].join(" · ");
    case "socials":
      return text(item.url);
  }
}

/** Marca a la izquierda de cada fila: fecha del evento, período del hito o ícono. */
function Leading({ kind, item }: { kind: EntityKind; item: Item }) {
  if (kind === "events") {
    if (!item.date) {
      return (
        <span className="flex size-11 shrink-0 flex-col items-center justify-center rounded-lg border border-dashed text-[0.65rem] leading-tight text-muted-foreground">
          a conf.
        </span>
      );
    }
    const date = new Date(`${item.date}T00:00:00Z`);
    return (
      <span className="flex size-11 shrink-0 flex-col items-center justify-center rounded-lg border bg-background leading-none">
        <span className="text-[0.65rem] font-medium text-primary uppercase">{monthFormat.format(date).replace(".", "")}</span>
        <span className="text-base font-semibold tabular-nums">{date.getUTCDate()}</span>
      </span>
    );
  }
  if (kind === "history" || kind === "periods") {
    return (
      <span className="flex h-11 w-24 shrink-0 items-center justify-center rounded-lg border bg-background px-2 text-center text-xs leading-tight font-semibold tabular-nums">
        {text(kind === "history" ? item.year : item.period)}
      </span>
    );
  }
  if (kind === "gallery" && item.imageId) {
    return <img src={mediaUrl(String(item.imageId), "thumb")} alt="" loading="lazy" className="h-11 w-16 shrink-0 rounded-lg border object-cover" />;
  }
  const Icon = icons[kind];
  // El ícono es decorativo: en pantallas angostas se oculta para dar lugar al texto.
  return (
    <span className="hidden size-11 shrink-0 items-center justify-center rounded-lg border bg-background text-muted-foreground sm:flex">
      <Icon className="size-5" />
    </span>
  );
}

type Editing = { mode: "new" } | { mode: "edit"; item: Item };

// Listado compacto: cada fila abre un panel lateral para editar; agregar y eliminar con confirmación.
export function EntityList({
  kind,
  items,
  title,
  onChanged,
}: {
  kind: EntityKind;
  items: Item[];
  title?: string;
  /** Vuelve a pedir el listado después de cada cambio. */
  onChanged: () => void;
}) {
  const config = entityConfig[kind];
  // Se guarda el último elemento aparte del "abierto" para que el contenido no desaparezca durante la animación de cierre.
  const [editing, setEditing] = useState<Editing>({ mode: "new" });
  const [sheetOpen, setSheetOpen] = useState(false);
  const [deleting, setDeleting] = useState<Item | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const openEditor = (next: Editing) => {
    setEditing(next);
    setSheetOpen(true);
  };
  const closeEditor = () => setSheetOpen(false);
  const askDelete = (item: Item) => {
    setDeleting(item);
    setConfirmOpen(true);
  };
  const [busy, startTransition] = useTransition();
  const Icon = icons[kind];
  const hasLongText = config.fields.some((f) => f.type === "markdown");
  const pendingCount = items.filter((i) => i.pending === true).length;
  const label = (item: Item) => text(item[config.titleField]) || text(item.description) || "Sin título";
  const newLabel = `${config.feminine ? "Nueva" : "Nuevo"} ${config.singular}`;

  // Ejecuta una operación con aviso; después de un cambio se vuelve a pedir el listado.
  function run(task: () => Promise<string>, after?: () => void) {
    startTransition(async () => {
      try {
        toast.success(await task());
        after?.();
        onChanged();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "No se pudo completar.");
      }
    });
  }

  const base = `/admin/entities/${kind}`;
  const move = (id: string, direction: "up" | "down") =>
    run(async () => {
      await api(`${base}/${id}/move`, { method: "POST", body: { direction } });
      return "Orden actualizado.";
    });
  const save = (id: string | null) => async (data: FormPayload) => {
    if (id === null) await api(base, { method: "POST", body: data });
    else await api(`${base}/${id}`, { method: "PUT", body: data });
    onChanged();
    return id === null ? "Agregado." : "Cambios guardados.";
  };
  const remove = (id: string) =>
    run(async () => {
      await api(`${base}/${id}`, { method: "DELETE" });
      return "Eliminado.";
    }, () => setConfirmOpen(false));

  const addButton = (
    <Button onClick={() => openEditor({ mode: "new" })}>
      <Plus /> Agregar
    </Button>
  );

  return (
    <>
      <Card className="gap-0 pb-0">
        <CardHeader className="border-b pb-4">
          {title && <CardTitle>{title}</CardTitle>}
          <CardDescription>
            {items.length} {items.length === 1 ? "elemento" : "elementos"}
            {pendingCount > 0 && (
              <span className="text-amber-700 dark:text-amber-300">
                {" "}
                · {pendingCount} {pendingCount === 1 ? "pendiente" : "pendientes"}
              </span>
            )}
            {config.sortable && items.length > 1 && " · el orden es el mismo que en el sitio"}
          </CardDescription>
          <CardAction>{addButton}</CardAction>
        </CardHeader>

        <CardContent className="px-0">
          {items.length === 0 ? (
            <Empty className="py-12">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Icon />
                </EmptyMedia>
                <EmptyTitle>{config.empty}</EmptyTitle>
                <EmptyDescription>Lo que agregues aparece en el sitio al instante.</EmptyDescription>
              </EmptyHeader>
              <EmptyContent>{addButton}</EmptyContent>
            </Empty>
          ) : (
            <ul className="divide-y">
              {items.map((item, index) => (
                <li key={item.id} className="group flex items-center gap-3 px-(--card-spacing) py-3 transition-colors hover:bg-muted/40">
                  {config.sortable && (
                    <div className="-ml-2 flex flex-col">
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        aria-label={`Subir ${label(item)}`}
                        disabled={busy || index === 0}
                        onClick={() => move(item.id, "up")}
                      >
                        <ArrowUp />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        aria-label={`Bajar ${label(item)}`}
                        disabled={busy || index === items.length - 1}
                        onClick={() => move(item.id, "down")}
                      >
                        <ArrowDown />
                      </Button>
                    </div>
                  )}
                  <Leading kind={kind} item={item} />
                  <button
                    type="button"
                    onClick={() => openEditor({ mode: "edit", item })}
                    className="min-w-0 flex-1 rounded-md text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="max-w-full truncate font-medium">{label(item)}</span>
                      {item.pending === true && (
                        <Badge variant="outline" className="border-amber-500/50 text-amber-800 dark:text-amber-300">
                          Pendiente
                        </Badge>
                      )}
                    </span>
                    <span className="block truncate text-sm text-muted-foreground">{subtitle(kind, item) || "—"}</span>
                  </button>
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={<Button variant="ghost" size="icon-sm" aria-label={`Acciones para ${label(item)}`} />}
                    >
                      <MoreHorizontal />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="min-w-40">
                      <DropdownMenuItem onClick={() => openEditor({ mode: "edit", item })}>
                        <Pencil /> Editar
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive" onClick={() => askDelete(item)}>
                        <Trash2 /> Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className={cn("w-full gap-0", hasLongText ? "data-[side=right]:sm:max-w-2xl" : "data-[side=right]:sm:max-w-lg")}>
          <>
              <SheetHeader className="border-b">
                <SheetTitle>{editing.mode === "new" ? newLabel : `Editar ${config.singular}`}</SheetTitle>
                <SheetDescription>
                  {editing.mode === "new" ? "Completá los datos y guardá para publicarlo." : label(editing.item)}
                </SheetDescription>
              </SheetHeader>
              <EntityForm
                layout="panel"
                className="pt-4"
                key={sheetOpen ? (editing.mode === "new" ? "new" : `${editing.item.id}`) : "closed"}
                idPrefix={`${kind}-${editing.mode === "new" ? "new" : editing.item.id}`}
                fields={config.fields}
                schema={entitySchemas[kind]}
                values={editing.mode === "edit" ? editing.item : undefined}
                action={save(editing.mode === "edit" ? editing.item.id : null)}
                submitLabel={editing.mode === "new" ? "Agregar" : "Guardar cambios"}
                onSuccess={closeEditor}
                secondaryAction={
                  <Button type="button" variant="outline" onClick={closeEditor}>
                    Cancelar
                  </Button>
                }
              />
          </>
        </SheetContent>
      </Sheet>

      <ConfirmDelete
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={`¿Eliminar “${deleting ? label(deleting) : ""}”?`}
        description="Se quita del sitio de inmediato. Esta acción no se puede deshacer."
        pending={busy}
        onConfirm={() => deleting && remove(deleting.id)}
      />
    </>
  );
}
