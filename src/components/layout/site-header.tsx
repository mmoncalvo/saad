

import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { navigation } from "@shared/navigation";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { SaadLogo } from "@/components/brand/saad-logo";
import { cn } from "@/lib/utils";
import { useActiveSection } from "./use-active-section";

/**
 * Enlace a una sección de la portada (/#seccion). La navegación y el scroll hasta el ancla los hace
 * React Router (ScrollRestoration). Solo si ya se está en la portada ese scroll se pide suave, para
 * que se vea el recorrido; al volver atrás o al llegar de otra página el salto es inmediato.
 */
function SectionLink({ id, onNavigate, ...props }: { id: string; onNavigate?: () => void } & Omit<React.ComponentProps<typeof Link>, "to" | "id">) {
  const { pathname } = useLocation();
  return (
    <Link
      to={`/#${id}`}
      onClick={() => {
        onNavigate?.();
        if (pathname === "/" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) smoothNextScroll();
      }}
      {...props}
    />
  );
}

/** Hace suave el próximo scroll de la página y después vuelve al comportamiento normal (inmediato). */
function smoothNextScroll() {
  const root = document.documentElement;
  root.style.scrollBehavior = "smooth";
  const restore = () => {
    root.style.scrollBehavior = "";
    window.removeEventListener("scrollend", restore);
  };
  window.addEventListener("scrollend", restore);
  // Por si el navegador no tiene scrollend o no hubo scroll (ya estaba en la sección).
  setTimeout(restore, 1500);
}

export function SiteHeader({ name, shortName }: { name: string; shortName: string }) {
  const [open, setOpen] = useState(false);
  const active = useActiveSection();

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <SectionLink id="inicio" className="flex items-center text-foreground" aria-label={`${name}: ir al inicio`}>
          <SaadLogo title={shortName} className="h-10" />
        </SectionLink>

        <nav aria-label="Principal" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {navigation.map((item) => (
              <li key={item.id}>
                <SectionLink
                  id={item.id}
                  aria-current={active === item.id ? "location" : undefined}
                  className={cn(
                    // El ::after reserva el ancho en negrita, para que el menú no se corra al marcar un item.
                    "inline-flex flex-col items-center rounded-md px-3 py-2 text-sm text-foreground/75 transition-colors hover:text-foreground",
                    "after:invisible after:h-0 after:overflow-hidden after:font-semibold after:content-[attr(data-label)]",
                    active === item.id && "font-semibold text-foreground",
                  )}
                  data-label={item.label}
                >
                  {item.label}
                </SectionLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full md:hidden"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Principal" className="border-t border-border/60 md:hidden">
          <ul className="mx-auto flex max-w-6xl flex-col px-4 py-2 sm:px-6">
            {navigation.map((item) => (
              <li key={item.id}>
                <SectionLink
                  id={item.id}
                  onNavigate={() => setOpen(false)}
                  aria-current={active === item.id ? "location" : undefined}
                  className={cn(
                    "block rounded-md px-3 py-3 text-foreground/80 hover:bg-foreground/5 hover:text-foreground",
                    active === item.id && "bg-foreground/5 font-semibold text-foreground",
                  )}
                >
                  {item.label}
                </SectionLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
