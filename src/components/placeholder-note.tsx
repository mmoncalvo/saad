import { cn } from "@/lib/utils";

// Aviso visible para contenido que todavía falta cargar.
export function PlaceholderNote({
  children = "Contenido pendiente",
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      data-placeholder
      className={cn(
        "inline-flex items-center gap-1 rounded-md font-sans border border-dashed border-amber-500/70 bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-300",
        className,
      )}
    >
      {children}
    </span>
  );
}
