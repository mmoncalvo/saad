// Lecturas del contenido del sitio, compartidas por la API pública y el panel.
import { literal, type FindOptions, type Order } from 'sequelize';
import type { Model } from 'sequelize-typescript';
import type { EntityKind } from '../../shared/entities.js';
import type { SiteContent, SiteSettings as SiteSettingsDTO } from '../../shared/types.js';
import { Authority, Event, HistoryEntry, Project, SiteSettings, SocialLink } from '../models/index.js';
import { HttpError } from '../middleware/errorHandler.js';

/** Modelo de cada listado editable. */
export const entityModels = {
  events: Event,
  history: HistoryEntry,
  projects: Project,
  authorities: Authority,
  socials: SocialLink,
} as const satisfies Record<EntityKind, unknown>;

/** Eventos por fecha, los que no tienen (a confirmar) al final; el resto en el orden definido a mano. */
export const entityOrder = (kind: EntityKind): Order =>
  kind === 'events'
    ? [[literal('"date" IS NULL'), 'ASC'], ['date', 'ASC'], ['createdAt', 'ASC']]
    : [['sortOrder', 'ASC'], ['createdAt', 'ASC']];

/** Campos públicos de cada elemento (sin fechas de alta ni orden). */
const serializers = {
  events: (e: Event) => ({ id: e.id, title: e.title, date: e.date, time: e.time, location: e.location, description: e.description, pending: e.pending }),
  history: (h: HistoryEntry) => ({ id: h.id, period: h.period, title: h.title, description: h.description, pending: h.pending }),
  projects: (p: Project) => ({ id: p.id, title: p.title, description: p.description, status: p.status, pending: p.pending }),
  authorities: (a: Authority) => ({ id: a.id, role: a.role, name: a.name, pending: a.pending }),
  socials: (s: SocialLink) => ({ id: s.id, label: s.label, url: s.url }),
};

/** Modelo de un listado, con tipo laxo: todos se leen y escriben igual. */
export const entityModel = (kind: EntityKind) => entityModels[kind] as unknown as typeof Project;

export async function listEntity(kind: EntityKind) {
  const rows = await entityModel(kind).findAll({ order: entityOrder(kind) } as FindOptions);
  const serialize = serializers[kind] as (row: Model) => unknown;
  return rows.map((row) => serialize(row));
}

export async function getSettings(): Promise<SiteSettingsDTO> {
  const s = await SiteSettings.findByPk(1);
  if (!s) throw new HttpError(500, 'Falta la configuración del sitio: correr npm run db:seed');
  return {
    name: s.name,
    shortName: s.shortName,
    tagline: s.tagline,
    description: s.description,
    aboutIntro: s.aboutIntro,
    aboutMission: s.aboutMission,
    contactEmail: s.contactEmail,
    contactPhone: s.contactPhone,
    contactAddress: s.contactAddress,
  };
}

/** Todo lo que muestra la página pública, en una sola respuesta. */
export async function getSiteContent(): Promise<SiteContent> {
  const [settings, events, history, projects, authorities, socials] = await Promise.all([
    getSettings(),
    listEntity('events'),
    listEntity('history'),
    listEntity('projects'),
    listEntity('authorities'),
    listEntity('socials'),
  ]);
  const contact = { email: settings.contactEmail, phone: settings.contactPhone, address: settings.contactAddress, socials: socials as SiteContent['contact']['socials'] };
  return {
    site: { name: settings.name, shortName: settings.shortName, tagline: settings.tagline, description: settings.description },
    events: events as SiteContent['events'],
    about: { intro: settings.aboutIntro, mission: settings.aboutMission, history: history as SiteContent['about']['history'] },
    projects: projects as SiteContent['projects'],
    authorities: authorities as SiteContent['authorities'],
    // Pendiente mientras no haya ningún dato de contacto cargado.
    contact: { ...contact, pending: !contact.email && !contact.phone && !contact.address && contact.socials.length === 0 },
  };
}
