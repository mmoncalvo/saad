import type { SiteContent } from "@shared/types";
import { Section } from "@/components/layout/section";
import { PlaceholderNote } from "@/components/placeholder-note";

export function ContactSection({ contact }: { contact: SiteContent["contact"] }) {
  const rows = [
    { label: "Correo", value: contact.email, href: contact.email && `mailto:${contact.email}` },
    { label: "Teléfono", value: contact.phone, href: contact.phone && `tel:${contact.phone.replace(/[^\d+]/g, "")}` },
    { label: "Dirección", value: contact.address, href: null },
  ];

  return (
    <Section id="contacto" eyebrow="Escribinos" title="Contacto" className="bg-muted/40">
      {contact.pending && <PlaceholderNote className="mb-6">Datos de contacto pendientes</PlaceholderNote>}
      <dl className="grid gap-6 sm:grid-cols-3">
        {rows.map((row) => (
          <div key={row.label}>
            <dt className="font-sans text-xs font-medium tracking-wide text-muted-foreground uppercase">{row.label}</dt>
            <dd className="mt-1 text-lg whitespace-pre-line">
              {row.value ? (
                row.href ? (
                  <a href={row.href} className="underline-offset-4 hover:underline">
                    {row.value}
                  </a>
                ) : (
                  row.value
                )
              ) : (
                <span className="text-muted-foreground">A completar</span>
              )}
            </dd>
          </div>
        ))}
      </dl>
      {contact.socials.length > 0 && (
        <ul className="mt-8 flex flex-wrap gap-4">
          {contact.socials.map((s) => (
            <li key={s.id}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
