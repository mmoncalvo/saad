import { BASE } from '@/api';

/** Dirección de una imagen subida desde el panel; "thumb" es la miniatura (800 px). */
export const mediaUrl = (id: string, variant?: 'thumb') => `${BASE}/api/media/${id}${variant ? `/${variant}` : ''}`;
