import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { navigation, type SectionId } from "@shared/navigation";

/** Alto del navbar fijo (h-16 + 1px de borde), igual que el scroll-mt de las secciones. */
const HEADER_HEIGHT = 65;

/**
 * Sección del menú en la que se está: en la portada, la última cuyo borde superior ya pasó el
 * primer tercio de la pantalla (o la última del menú al llegar al final de la página); en las
 * páginas internas, la sección a la que pertenecen (/galeria, /proyectos/...).
 */
export function useActiveSection(): SectionId | null {
  const { pathname } = useLocation();
  const [active, setActive] = useState<SectionId | null>(null);
  const onHome = pathname === "/";

  useEffect(() => {
    if (!onHome) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const root = document.documentElement;
      const atBottom = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
      const line = HEADER_HEIGHT + (window.innerHeight - HEADER_HEIGHT) / 3;
      let current: SectionId | null = null;
      for (const { id } of navigation) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (atBottom || el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // El contenido llega después del primer render y cambia el alto de las secciones.
    const resize = new ResizeObserver(schedule);
    resize.observe(document.body);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      resize.disconnect();
    };
  }, [onHome]);

  if (onHome) return active;
  if (pathname.startsWith("/galeria")) return "galeria";
  if (pathname.startsWith("/proyectos/")) return "proyectos";
  return null;
}
