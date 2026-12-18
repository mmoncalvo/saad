import { passwordFields } from '@shared/entities';
import type { Session } from '@shared/types';
import { api } from '@/api';
import { useAuth } from '@/context/AuthContext';
import { useTitle } from '@/hooks/useTitle';
import { EntityForm } from '@/components/admin/entity-form';
import { PageHeader } from '@/components/admin/page-header';

export default function Account() {
  useTitle('Mi contraseña', { admin: true });
  const { signIn } = useAuth();

  return (
    <>
      <PageHeader title="Mi contraseña" description="Al cambiarla se cierran tus sesiones en otros dispositivos." />
      <div className="max-w-xl">
        <EntityForm
          idPrefix="password"
          submitLabel="Cambiar contraseña"
          title="Cambiar contraseña"
          resetOnSuccess
          fields={passwordFields}
          action={async (data) => {
            // La sesión de este dispositivo sigue con el token nuevo; las demás quedan cerradas.
            signIn(await api<Session>('/auth/me/password', { method: 'PUT', body: data }));
            return 'Contraseña actualizada. Se cerraron las demás sesiones.';
          }}
        />
      </div>
    </>
  );
}
