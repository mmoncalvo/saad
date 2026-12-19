import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";

/** Pasó el final del hero; en las páginas sin hero (galería, proyectos), media pantalla de scroll. */
function pastHero() {
  const hero = document.getElementById("inicio");
  const limit = hero ? hero.getBoundingClientRect().bottom + window.scrollY : window.innerHeight / 2;
  return window.scrollY >= limit;
}

// Botón para volver arriba, centrado abajo. Aparece recién cuando el hero quedó atrás.
export function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  const { key } = useLocation();

  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setVisible(pastHero()));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [key]); // al cambiar de página se vuelve a calcular, aunque el scroll no se mueva

  function toTop() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }

  return (
    <button
      type="button"
      onClick={toTop}
      aria-label="Volver arriba"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={cn(
        "fixed bottom-6 left-1/2 z-40 flex size-11 -translate-x-1/2 items-center justify-center rounded-full border border-border bg-background/80 text-foreground shadow-lg backdrop-blur-md transition-[opacity,translate] duration-300 ease-out outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0",
      )}
    >
      <ArrowUp className="size-5" />
    </button>
  );
}
