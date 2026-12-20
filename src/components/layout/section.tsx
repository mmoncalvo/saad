import { createContext, useContext } from "react";
import { cn } from "@/lib/utils";
import type { SectionId } from "@shared/navigation";

// Contenedor común de cada sección con su ancla, en piezas que se combinan (como Card de shadcn):
// - Con `title`, Section arma el encabezado arriba del contenido (el caso habitual).
// - Sin `title`, el contenido ubica <SectionHeader> donde lo necesite (por ejemplo, en una columna).
// En los dos casos el h2 lleva el id que nombra a la sección (aria-labelledby).

const SectionContext = createContext<SectionId | null>(null);

const titleId = (id: SectionId) => `${id}-title`;

export function Section({
  id,
  title,
  eyebrow,
  className,
  children,
}: {
  id: SectionId;
  title?: string;
  eyebrow?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <SectionContext.Provider value={id}>
      <section id={id} aria-labelledby={titleId(id)} className={cn("scroll-mt-[calc(4rem+1px)] py-20 sm:py-28", className)}>
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {title && <SectionHeader title={title} eyebrow={eyebrow} className="mb-10 max-w-2xl" />}
          {children}
        </div>
      </section>
    </SectionContext.Provider>
  );
}

/** Rótulo y título (h2) de la sección que lo contiene. */
export function SectionHeader({ title, eyebrow, className }: { title: string; eyebrow?: string; className?: string }) {
  const id = useContext(SectionContext);
  if (!id) throw new Error("SectionHeader va dentro de un <Section>.");
  return (
    <header className={className}>
      {eyebrow && <p className="mb-2 font-sans text-sm font-medium uppercase tracking-widest text-muted-foreground">{eyebrow}</p>}
      <h2 id={titleId(id)} className="font-display text-3xl font-medium sm:text-4xl">
        {title}
      </h2>
    </header>
  );
}
