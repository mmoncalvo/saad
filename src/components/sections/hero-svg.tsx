import type { SiteContent } from "@shared/types";
import { SouthernSky } from "@/components/southern-sky";

// RESPALDO: hero anterior con el cielo dibujado en SVG. Para volver a usarlo, importar HeroSvg en Home.tsx.
// El hero siempre es nocturno, independientemente del modo de color.
export function HeroSvg({ site }: { site: SiteContent["site"] }) {
  return (
    <section id="inicio" className="relative isolate scroll-mt-[calc(4rem+1px)] flex min-h-[85svh] items-end overflow-hidden text-white">
      <SouthernSky className="absolute inset-0 -z-10 size-full" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
      <div className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 sm:pb-24">
        <p className="mb-3 font-sans text-sm uppercase tracking-[0.25em] text-white/70">{site.shortName}</p>
        <h1 className="max-w-4xl font-display text-4xl leading-[1.1] font-medium text-balance sm:text-6xl">{site.name}</h1>
        {site.tagline && <p className="mt-5 max-w-xl text-xl text-white/85 italic">{site.tagline}</p>}
      </div>
    </section>
  );
}
