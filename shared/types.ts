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

export interface HistoryItem {
  id: string;
  period: string;
  title: string;
  description: string;
  pending: boolean;
}

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  status: string;
  pending: boolean;
}

export interface AuthorityItem {
  id: string;
  role: string;
  name: string;
  pending: boolean;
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
  about: { intro: string; mission: string; history: HistoryItem[] };
  projects: ProjectItem[];
  authorities: AuthorityItem[];
  contact: { email: string; phone: string; address: string; socials: SocialItem[]; pending: boolean };
}

/** Fila de datos generales, como la edita el panel. */
export interface SiteSettings extends SiteInfo {
  aboutIntro: string;
  aboutMission: string;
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

export interface Overview {
  sections: { kind: 'events' | 'history' | 'projects' | 'authorities'; total: number; pending: number }[];
  /** El usuario de la sesión sigue con la contraseña inicial "admin". */
  defaultPassword: boolean;
}
