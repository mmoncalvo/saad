import { contactFields } from '@shared/entities';
import { contactSchema } from '@shared/schemas';
import type { SiteSettings } from '@shared/types';
import { api } from '@/api';
import { useFetch } from '@/hooks/useFetch';
import { useTitle } from '@/hooks/useTitle';
import { useContentChanges } from '@/socket';
import { AdminPageSkeleton } from '@/components/admin/admin-page-skeleton';
import { EntityForm } from '@/components/admin/entity-form';
import { EntityList, type Item } from '@/components/admin/entity-list';
import { PageHeader } from '@/components/admin/page-header';

export default function Contact() {
  useTitle('Contacto', { admin: true });
  const { data: settings, setData } = useFetch<SiteSettings>('/admin/settings');
  const { data: socials, reload } = useFetch<Item[]>('/admin/entities/socials');
  useContentChanges(reload);
  if (!settings || !socials) return <AdminPageSkeleton />;

  return (
    <>
      <PageHeader
        title="Contacto"
        description="Mientras no haya ningún dato cargado, el sitio muestra el aviso de contacto pendiente."
      />
      <div className="grid gap-6">
        <EntityForm
          key={JSON.stringify(settings)}
          idPrefix="contact"
          title="Datos de contacto"
          fields={contactFields}
          schema={contactSchema}
          values={{ ...settings }}
          action={async (data) => {
            setData(await api<SiteSettings>('/admin/contact', { method: 'PUT', body: data }));
            return 'Cambios guardados.';
          }}
        />
        <EntityList kind="socials" items={socials} title="Redes sociales" onChanged={reload} />
      </div>
    </>
  );
}
