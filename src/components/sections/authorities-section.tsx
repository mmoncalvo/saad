import type { SiteContent } from "@shared/types";
import { groupConsecutive } from "@/lib/group";
import { Section } from "@/components/layout/section";
import { PlaceholderNote } from "@/components/placeholder-note";
import { Info } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function AuthoritiesSection({ authorities }: { authorities: SiteContent["authorities"] }) {
  return (
    <Section id="autoridades" eyebrow="Quiénes la integran" title="Autoridades y miembros" className="bg-muted/40">
      <div className="space-y-14">
        {groupConsecutive(authorities, (i) => i.group).map(({ key: group, items }) => (
          <section key={group} aria-label={group}>
            <h3 className="mb-6 font-display text-2xl font-medium">{group}</h3>
            <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((a) => (
                <div key={a.id} className="border-t border-border pt-4">
                  {a.role && (
                    <dt className="mb-1 font-sans text-xs font-medium tracking-wide text-muted-foreground uppercase">{a.role}</dt>
                  )}
                  <dd className="flex items-center gap-1.5 font-display text-lg">
                    {a.name}
                    {a.note && (
                      <Popover>
                        <PopoverTrigger
                          aria-label={`Más información sobre ${a.name}`}
                          className="inline-flex size-6 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none data-popup-open:text-foreground"
                        >
                          <Info className="size-4" aria-hidden />
                        </PopoverTrigger>
                        <PopoverContent className="px-4 py-3 font-sans text-[0.9375rem] font-medium shadow-lg shadow-black/25">{a.note}</PopoverContent>
                      </Popover>
                    )}
                  </dd>
                  {a.pending && <PlaceholderNote className="mt-2" />}
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </Section>
  );
}
