import { settingsFields } from '@shared/entities';
import { settingsSchema } from '@shared/schemas';
import type { SiteSettings } from '@shared/types';
import { api } from '@/api';
import { useFetch } from '@/hooks/useFetch';
import { useTitle } from '@/hooks/useTitle';
import { AdminPageSkeleton } from '@/components/admin/admin-page-skeleton';
import { EntityForm } from '@/components/admin/entity-form';
import { PageHeader } from '@/components/admin/page-header';

export default function Settings() {
  useTitle('Datos generales', { admin: true });
  const { data: settings, setData } = useFetch<SiteSettings>('/admin/settings');
  if (!settings) return <AdminPageSkeleton />;

  return (
    <>
      <PageHeader title="Datos generales" description="Nombre, textos del inicio y de Quiénes somos." />
      <EntityForm
        key={JSON.stringify(settings)}
        idPrefix="settings"
        title="Información del sitio"
        description="Se usa en el encabezado, el inicio, Quiénes somos y los resultados de buscadores."
        fields={settingsFields}
        schema={settingsSchema}
        values={{ ...settings }}
        action={async (data) => {
          setData(await api<SiteSettings>('/admin/settings', { method: 'PUT', body: data }));
          return 'Cambios guardados.';
        }}
      />
    </>
  );
}
