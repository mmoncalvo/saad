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
              {/* El botón del menú achica todo svg a 16px: el tamaño del logo va con ! para ganarle.
                  Abierto, el pie del logo y la línea base de «Administración» quedan a la misma altura;
                  con el menú colapsado entra en el cuadrado de 32px. */}
              <span className="mr-2 flex h-8 shrink-0 -translate-y-[2.5px] items-center justify-center text-sidebar-foreground group-data-[collapsible=icon]:mr-0 group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:translate-y-0">
                <SaadLogo
                  title="SAAD"
                  className="h-8! w-auto! group-data-[collapsible=icon]:h-auto! group-data-[collapsible=icon]:w-8!"
                />
              </span>
              <span className="flex-1 translate-y-[9px] truncate text-left text-xs leading-tight text-muted-foreground">
                Administración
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
