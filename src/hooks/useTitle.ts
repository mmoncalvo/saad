import { useEffect } from 'react';

const SITE = 'Sociedad Amigos de la Astronomía de Dolores (SAAD)';

/** Título de la página. Las del panel pasan `admin` para obtener "Eventos · Administración". */
export function useTitle(title?: string, { admin = false } = {}) {
  useEffect(() => {
    if (admin) document.title = title ? `${title} · Administración` : 'Administración';
    else document.title = title ?? SITE;
  }, [title, admin]);
}
