import type { EntityKind } from '@shared/entities';
import { useFetch } from '@/hooks/useFetch';
import { useTitle } from '@/hooks/useTitle';
import { useContentChanges } from '@/socket';
import { AdminPageSkeleton } from '@/components/admin/admin-page-skeleton';
import { EntityList, type Item } from '@/components/admin/entity-list';
import { PageHeader } from '@/components/admin/page-header';

// Página de un listado editable (eventos, historia, proyectos, autoridades).
export default function EntityPage({ kind, title, description }: { kind: EntityKind; title: string; description: string }) {
  useTitle(title, { admin: true });
  const { data: items, reload } = useFetch<Item[]>(`/admin/entities/${kind}`);
  // Si otra persona edita el mismo listado, se ve al instante.
  useContentChanges(reload);
  if (!items) return <AdminPageSkeleton />;

  return (
    <>
      <PageHeader title={title} description={description} />
      <EntityList kind={kind} items={items} onChanged={reload} />
    </>
  );
}
