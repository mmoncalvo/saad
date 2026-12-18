import { Link, useLocation } from "react-router-dom";
import { SaadLogo } from "@/components/brand/saad-logo";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { adminNav } from "./nav-config";

type Props = {
  /** Contador de pendientes por listado, resuelto en el servidor. */
  badges: Partial<Record<string, React.ReactNode>>;
  /** Menú del usuario (se carga aparte porque depende de la sesión). */
  footer: React.ReactNode;
};

export function AppSidebar({ badges, footer }: Props) {
  const { pathname } = useLocation();
  const { isMobile, setOpenMobile } = useSidebar();
  // En el celular el menú es un panel: se cierra al elegir una sección.
  const closeOnMobile = () => isMobile && setOpenMobile(false);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link to="/admin" onClick={closeOnMobile} />}>
              <span className="flex size-8 shrink-0 items-center justify-center text-sidebar-foreground">
                <SaadLogo title="SAAD" className="h-auto w-8" />
              </span>
              <span className="grid flex-1 text-left leading-tight">
                <span className="truncate font-semibold">SAAD</span>
                <span className="truncate text-xs text-muted-foreground">Administración</span>
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {adminNav.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.links.map((link) => {
                  const active = pathname === link.href;
                  return (
                    <SidebarMenuItem key={link.href}>
                      <SidebarMenuButton
                        isActive={active}
                        tooltip={link.label}
                        render={
                          <Link to={link.href} aria-current={active ? "page" : undefined} onClick={closeOnMobile} />
                        }
                      >
                        <link.icon />
                        <span>{link.label}</span>
                      </SidebarMenuButton>
                      {link.kind && badges[link.kind]}
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter>{footer}</SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
