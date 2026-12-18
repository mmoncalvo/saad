import { Link, useLocation } from "react-router-dom";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { adminNav } from "./nav-config";

// Panel › Grupo › Sección. El grupo no es una página, así que va como texto.
export function AdminBreadcrumb() {
  const { pathname } = useLocation();
  const group = adminNav.find((g) => g.links.some((l) => l.href === pathname));
  const link = group?.links.find((l) => l.href === pathname);
  const isHome = pathname === "/admin";

  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          {isHome ? (
            <BreadcrumbPage>Panel</BreadcrumbPage>
          ) : (
            <BreadcrumbLink render={<Link to="/admin" />}>Panel</BreadcrumbLink>
          )}
        </BreadcrumbItem>
        {!isHome && group && link && (
          <>
            <BreadcrumbSeparator className="hidden sm:block" />
            <BreadcrumbItem className="hidden sm:inline-flex">{group.label}</BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{link.label}</BreadcrumbPage>
            </BreadcrumbItem>
          </>
        )}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
