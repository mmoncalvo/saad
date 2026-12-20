import { useEffect, useRef } from "react";
import type { SiteContent } from "@shared/types";

// Foto: Cruz del Sur sobre la Vía Láctea. A. Fujii / ESO, licencia CC BY 4.0 (el crédito es obligatorio).
// Respaldo del hero anterior, con el cielo en SVG: hero-svg.tsx.
const PHOTO_CREDIT_URL = "https://www.eso.org/public/images/eso1629l/";

// Igual que el <link rel="preload"> de index.html: si cambian, cambiar los dos.
// En vertical la foto se recorta a lo alto y se ve mucho más ancha que la pantalla.
const HERO_SIZES = "(orientation: portrait) 330vw, 100vw";
const HERO_AVIF = [960, 1280, 1920, 2560].map((w) => `/hero/cruz-del-sur-${w}.avif ${w}w`).join(", ");

// Al hacer scroll el cielo baja más lento que la página (parallax) y gira alrededor de la Cruz,
// como el giro del cielo austral (horario mirando al sur).
const PARALLAX = 0.25;
const MAX_ROTATION_DEG = 15;
// Zoom mínimo, para el parallax y porque el giro no es exactamente desde el centro.
const BASE_SCALE = 1.12;

/** Zoom que necesita un rectángulo girado para seguir cubriendo su lugar sin mostrar los bordes. */
function coverScale(rotationDeg: number, width: number, height: number) {
  const angle = (rotationDeg * Math.PI) / 180;
  const ratio = Math.max(width / height, height / width);
  return BASE_SCALE * (Math.cos(angle) + Math.sin(angle) * ratio);
}

// El hero siempre es nocturno, independientemente del modo de color.
export function Hero({ site }: { site: SiteContent["site"] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const skyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const sky = skyRef.current;
    if (!section || !sky || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const height = section.offsetHeight;
      const y = Math.min(Math.max(window.scrollY, 0), height);
      const rotation = (y / height) * MAX_ROTATION_DEG;
      const scale = coverScale(rotation, sky.offsetWidth, sky.offsetHeight);
      sky.style.transform = `translate3d(0, ${y * PARALLAX}px, 0) rotate(${rotation}deg) scale(${scale})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section ref={sectionRef} id="inicio" className="relative isolate scroll-mt-[calc(4rem+1px)] flex min-h-[95svh] items-end overflow-hidden bg-black text-white">
      {/* Más alto que el hero hacia arriba: el parallax lo baja al hacer scroll. */}
      <div
        ref={skyRef}
        className="absolute inset-x-0 -top-[20%] bottom-0 -z-10 origin-[52%_47%] will-change-transform"
        style={{ transform: `scale(${BASE_SCALE})` }}
      >
        {/* AVIF en cuatro anchos (index.html la precarga); WebP para los navegadores sin AVIF. */}
        <picture className="block size-full">
          <source type="image/avif" srcSet={HERO_AVIF} sizes={HERO_SIZES} />
          <img
            src="/hero/cruz-del-sur-1280.webp"
            srcSet="/hero/cruz-del-sur-1280.webp 1280w, /hero/cruz-del-sur-2560.webp 2560w"
            sizes={HERO_SIZES}
            alt="La Cruz del Sur sobre la Vía Láctea, con Alfa Centauro a la izquierda y la Nebulosa de Carina a la derecha"
            fetchPriority="high"
            className="size-full object-cover object-[52%_47%]"
          />
        </picture>
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/15 to-black/30" />
      <div className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 sm:pb-24">
        <p className="mb-3 font-sans text-sm uppercase tracking-[0.25em] text-white/70">{site.shortName}</p>
        <h1 className="max-w-4xl font-display text-4xl leading-[1.1] font-medium text-balance sm:text-6xl">{site.name}</h1>
        {site.tagline && <p className="mt-5 max-w-xl text-xl text-white/85 italic">{site.tagline}</p>}
      </div>
      <a
        href={PHOTO_CREDIT_URL}
        target="_blank"
        rel="noreferrer"
        className="absolute right-3 bottom-2 font-sans text-[0.65rem] text-white/45 transition-colors hover:text-white/80"
      >
        Foto: A. Fujii / ESO · CC BY 4.0
      </a>
    </section>
  );
}
