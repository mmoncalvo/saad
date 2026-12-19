// Tipos compartidos entre el servidor y la web.

/** { success: true, data } o { success: false, error }; el error se muestra al usuario. */
export type ApiResponse<T> =
  | { success: true; data: T }
  | { success: false; error: string; fields?: Record<string, string> };

export interface SiteInfo {
  name: string;
  shortName: string;
  tagline: string;
  description: string;
}

export interface EventItem {
  id: string;
  title: string;
  /** AAAA-MM-DD, o null mientras la fecha esté a confirmar. */
  date: string | null;
  time: string;
  location: string;
  description: string;
  pending: boolean;
}

/** Etapa del cuadro de períodos de Quiénes somos. */
export interface PeriodItem {
  id: string;
  period: string;
  summary: string;
  pending: boolean;
}

/** Hito de la historia año por año. Sin título, el texto funciona como introducción del año. */
export interface HistoryItem {
  id: string;
  year: string;
  date: string;
  title: string;
  description: string;
  pending: boolean;
}

export interface ProjectItem {
  id: string;
  title: string;
  /** Dirección de la página propia: /proyectos/<slug>. */
  slug: string;
  summary: string;
  /** Texto completo en Markdown; vacío = sin página propia. */
  body: string;
  pending: boolean;
}

export interface AuthorityItem {
  id: string;
  group: string;
  role: string;
  name: string;
  note: string;
  pending: boolean;
}

/** Foto de la galería. Las imágenes se sirven desde /api/media/<id> (y /thumb, la miniatura). */
export interface GalleryItem {
  id: string;
  imageId: string;
  caption: string;
  /** AAAA-MM-DD, o null mientras la fecha esté a confirmar. */
  date: string | null;
  alt: string;
  pending: boolean;
  /** Tamaño de la foto, para reservar su lugar antes de que cargue. */
  width: number;
  height: number;
}

/** Respuesta al subir una imagen desde el panel. */
export interface UploadedMedia {
  id: string;
  width: number;
  height: number;
}

/** Enlace a un proyecto asociado o a una entidad relacionada. */
export interface LinkItem {
  id: string;
  group: string;
  label: string;
  url: string;
  description: string;
}

export interface SocialItem {
  id: string;
  label: string;
  url: string;
}

/** Todo lo que muestra el sitio público (GET /api/content). */
export interface SiteContent {
  site: SiteInfo;
  events: EventItem[];
  about: { intro: string; origins: string; periods: PeriodItem[]; history: HistoryItem[] };
  projects: ProjectItem[];
  links: LinkItem[];
  authorities: AuthorityItem[];
  gallery: GalleryItem[];
  contact: { email: string; phone: string; address: string; socials: SocialItem[]; pending: boolean };
}

/** Fila de datos generales, como la edita el panel. */
export interface SiteSettings extends SiteInfo {
  aboutIntro: string;
  aboutOrigins: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
}

export interface AdminUser {
  id: string;
  username: string;
  createdAt: string;
}

export interface Session {
  token: string;
  user: AdminUser;
}

/** Respuesta al editar un usuario; token solo si es el propio (la sesión sigue abierta con él). */
export interface UserUpdateResult {
  user: AdminUser;
  passwordChanged: boolean;
  token?: string;
}

export interface Overview {
  sections: { kind: 'events' | 'periods' | 'history' | 'authorities' | 'projects' | 'gallery'; total: number; pending: number }[];
  /** El usuario de la sesión sigue con la contraseña inicial "admin". */
  defaultPassword: boolean;
}
