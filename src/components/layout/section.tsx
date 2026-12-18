import { cn } from "@/lib/utils";
import type { SectionId } from "@shared/navigation";

// Contenedor común de cada sección con su ancla.
export function Section({
  id,
  title,
  eyebrow,
  className,
  children,
}: {
  id: SectionId;
  title: string;
  eyebrow?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("scroll-mt-20 py-20 sm:py-28", className)}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <header className="mb-10 max-w-2xl">
          {eyebrow && (
            <p className="mb-2 font-sans text-sm font-medium uppercase tracking-widest text-muted-foreground">{eyebrow}</p>
          )}
          <h2 id={`${id}-title`} className="font-display text-3xl font-medium sm:text-4xl">
            {title}
          </h2>
        </header>
        {children}
      </div>
    </section>
  );
}
