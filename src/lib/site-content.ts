import { useRouteLoaderData, type ShouldRevalidateFunctionArgs } from 'react-router-dom';
import type { SiteContent } from '@shared/types';
import { api } from '@/api';

// Contenido del sitio público: lo carga el loader de la ruta "site" (portada y proyectos).

export const siteContentLoader = () => api<SiteContent>('/content');

/**
 * Se pide una sola vez: navegar entre la portada y los proyectos no lo vuelve a pedir.
 * Solo se recarga a pedido (useRevalidator, cuando el panel guarda un cambio) o al reintentar.
 */
export function shouldRevalidateSiteContent({ currentUrl, nextUrl, defaultShouldRevalidate }: ShouldRevalidateFunctionArgs) {
  return currentUrl.href === nextUrl.href ? defaultShouldRevalidate : false;
}

export function useSiteContent() {
  return useRouteLoaderData('site') as SiteContent;
}
