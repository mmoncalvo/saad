import { PageHeader } from "@/components/admin/page-header";
import { DeleteUserButton, NewUserButton } from "@/components/admin/user-actions";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { AdminUser } from "@shared/types";
import { useAuth } from "@/context/AuthContext";
import { useFetch } from "@/hooks/useFetch";
import { useTitle } from "@/hooks/useTitle";
import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton";

const dateFormat = new Intl.DateTimeFormat("es-UY", { dateStyle: "medium", timeZone: "America/Montevideo" });

export default function Users() {
  useTitle("Usuarios", { admin: true });
  const { user: me } = useAuth();
  const { data: users, reload } = useFetch<AdminUser[]>("/admin/users");
  if (!users || !me) return <AdminPageSkeleton />;
  return (
    <>
      <PageHeader
        title="Usuarios"
        description="Personas que pueden entrar a este panel. Todas tienen los mismos permisos."
        actions={<NewUserButton onCreated={reload} />}
      />

      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="pl-(--card-spacing)">Usuario</TableHead>
              <TableHead>Alta</TableHead>
              <TableHead className="pr-(--card-spacing) text-right">
                <span className="sr-only">Acciones</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.id}>
                <TableCell className="pl-(--card-spacing)">
                  <span className="flex items-center gap-3">
                    <Avatar className="size-8 rounded-lg">
                      <AvatarFallback className="rounded-lg text-xs">{u.username.slice(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <span className="font-medium">{u.username}</span>
                    {u.id === me.id && <Badge variant="secondary">Vos</Badge>}
                  </span>
                </TableCell>
                <TableCell className="text-muted-foreground">{dateFormat.format(new Date(u.createdAt))}</TableCell>
                <TableCell className="pr-(--card-spacing) text-right">
                  {u.id !== me.id && <DeleteUserButton id={u.id} username={u.username} onDeleted={reload} />}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </>
  );
}
