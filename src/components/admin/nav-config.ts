import {
  CalendarDays,
  History,
  Images,
  Link2,
  ListOrdered,
  LayoutDashboard,
  type LucideIcon,
  Mail,
  Settings2,
  Telescope,
  UserCog,
  UsersRound,
} from "lucide-react";
import type { EntityKind } from "@shared/entities";

export type AdminLink = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Listado del que se muestran los pendientes en el menú. */
  kind?: Exclude<EntityKind, "socials" | "links">;
};

// Menú del panel, agrupado. También alimenta el breadcrumb.
export const adminNav: { label: string; links: AdminLink[] }[] = [
  {
    label: "General",
    links: [
      { href: "/admin", label: "Resumen", icon: LayoutDashboard },
      { href: "/admin/sitio", label: "Datos generales", icon: Settings2 },
    ],
  },
  {
    label: "Contenido",
    links: [
      { href: "/admin/eventos", label: "Eventos", icon: CalendarDays, kind: "events" },
      { href: "/admin/etapas", label: "Etapas", icon: ListOrdered, kind: "periods" },
      { href: "/admin/historia", label: "Historia", icon: History, kind: "history" },
      { href: "/admin/autoridades", label: "Autoridades", icon: UsersRound, kind: "authorities" },
      { href: "/admin/proyectos", label: "Proyectos", icon: Telescope, kind: "projects" },
      { href: "/admin/galeria", label: "Galería", icon: Images, kind: "gallery" },
      { href: "/admin/enlaces", label: "Enlaces", icon: Link2 },
      { href: "/admin/contacto", label: "Contacto y redes", icon: Mail },
    ],
  },
  {
    label: "Acceso",
    links: [
      { href: "/admin/usuarios", label: "Usuarios", icon: UserCog },
    ],
  },
];

export const adminLinks = adminNav.flatMap((group) => group.links);

export function findAdminLink(pathname: string) {
  return adminLinks.find((link) => link.href === pathname);
}
