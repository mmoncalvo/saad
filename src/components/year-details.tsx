import { ChevronDown } from "lucide-react";
import type { HistoryItem } from "@shared/types";
import { cn } from "@/lib/utils";
import { Markdown } from "@/components/markdown";
import { PlaceholderNote } from "@/components/placeholder-note";
import { AccordionItem, AccordionPanel, AccordionTrigger } from "@/components/ui/accordion";

// Un año de la historia, desplegable: los títulos de sus hitos en el encabezado y el texto completo al abrirlo.
// YearDetails usa <details> (cada año se abre por separado); YearAccordionItem va dentro de un <Accordion>
// (uno abierto a la vez, con animación).

const boxClass = "rounded-xl border border-border bg-background";

/** Los títulos van en una línea con "…"; `wrapWhenOpen` los muestra completos cuando el año está abierto. */
function YearHeading({ year, items, wrapWhenOpen }: { year: string; items: HistoryItem[]; wrapWhenOpen?: boolean }) {
  const pending = items.every((i) => i.pending);
  const titles = items.filter((i) => i.title).map((i) => i.title);
  return (
    <>
      <span className="w-16 shrink-0 font-display text-2xl tabular-nums">{year}</span>
      <span className={cn("min-w-0 flex-1 truncate text-muted-foreground", wrapWhenOpen && "group-data-open:whitespace-normal")}>{pending ? <PlaceholderNote /> : titles.join(" · ")}</span>
    </>
  );
}

function YearEvents({ items }: { items: HistoryItem[] }) {
  const pending = items.every((i) => i.pending);
  return (
    <ol className="space-y-8 border-t border-border px-5 py-6 sm:pl-25">
      {items.map((item) => (
        <li key={item.id}>
          {item.date && <p className="font-sans text-xs font-medium tracking-wide text-muted-foreground uppercase">{item.date}</p>}
          {item.title && <h4 className="mt-1 mb-2 font-display text-lg font-medium">{item.title}</h4>}
          {item.description && <Markdown className="text-foreground/80">{item.description}</Markdown>}
          {item.pending && !pending && <PlaceholderNote className="mt-2" />}
        </li>
      ))}
    </ol>
  );
}

export function YearDetails({ year, items }: { year: string; items: HistoryItem[] }) {
  return (
    <details className={`group ${boxClass}`}>
      <summary className="flex items-center gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden">
        <YearHeading year={year} items={items} />
        <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
      </summary>
      <YearEvents items={items} />
    </details>
  );
}

export function YearAccordionItem({ year, items }: { year: string; items: HistoryItem[] }) {
  return (
    <AccordionItem value={year} className={`group ${boxClass}`}>
      {/* Abierto, con los títulos en varias líneas, el año y la flecha quedan arriba, con la primera línea. */}
      <AccordionTrigger className="gap-4 rounded-xl px-5 py-4 group-data-open:items-start">
        <YearHeading year={year} items={items} wrapWhenOpen />
        <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform duration-300 ease-out group-data-open:mt-1.5 group-data-open:rotate-180 motion-reduce:transition-none" />
      </AccordionTrigger>
      <AccordionPanel>
        <YearEvents items={items} />
      </AccordionPanel>
    </AccordionItem>
  );
}
