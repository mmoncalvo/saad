// Lecturas del contenido del sitio, compartidas por la API pública y el panel.
import { literal, type FindOptions, type Order } from 'sequelize';
import type { Model } from 'sequelize-typescript';
import type { EntityKind } from '../../shared/entities.js';
import type { SiteContent, SiteSettings as SiteSettingsDTO } from '../../shared/types.js';
import { Authority, Event, HistoryEntry, Link, Period, Project, SiteSettings, SocialLink } from '../models/index.js';
import { HttpError } from '../middleware/errorHandler.js';

/** Modelo de cada listado editable. */
export const entityModels = {
  events: Event,
  periods: Period,
  history: HistoryEntry,
  authorities: Authority,
  projects: Project,
  links: Link,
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
  periods: (p: Period) => ({ id: p.id, period: p.period, summary: p.summary, pending: p.pending }),
  history: (h: HistoryEntry) => ({ id: h.id, year: h.year, date: h.date, title: h.title, description: h.description, pending: h.pending }),
  authorities: (a: Authority) => ({ id: a.id, group: a.group, role: a.role, name: a.name, note: a.note, pending: a.pending }),
  projects: (p: Project) => ({ id: p.id, title: p.title, slug: p.slug, summary: p.summary, body: p.body, pending: p.pending }),
  links: (l: Link) => ({ id: l.id, group: l.group, label: l.label, url: l.url, description: l.description }),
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
    aboutOrigins: s.aboutOrigins,
    contactEmail: s.contactEmail,
    contactPhone: s.contactPhone,
    contactAddress: s.contactAddress,
  };
}

/** Todo lo que muestra la página pública, en una sola respuesta. */
export async function getSiteContent(): Promise<SiteContent> {
  const [settings, events, periods, history, authorities, projects, links, socials] = await Promise.all([
    getSettings(),
    listEntity('events'),
    listEntity('periods'),
    listEntity('history'),
    listEntity('authorities'),
    listEntity('projects'),
    listEntity('links'),
    listEntity('socials'),
  ]);
  const contact = { email: settings.contactEmail, phone: settings.contactPhone, address: settings.contactAddress, socials: socials as SiteContent['contact']['socials'] };
  return {
    site: { name: settings.name, shortName: settings.shortName, tagline: settings.tagline, description: settings.description },
    events: events as SiteContent['events'],
    about: {
      intro: settings.aboutIntro,
      origins: settings.aboutOrigins,
      periods: periods as SiteContent['about']['periods'],
      history: history as SiteContent['about']['history'],
    },
    authorities: authorities as SiteContent['authorities'],
    projects: projects as SiteContent['projects'],
    links: links as SiteContent['links'],
    // Pendiente mientras no haya ningún dato de contacto cargado.
    contact: { ...contact, pending: !contact.email && !contact.phone && !contact.address && contact.socials.length === 0 },
  };
}

/** Pasa un título a dirección: minúsculas, sin tildes, palabras unidas por guiones. */
export function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'proyecto';
}

/** Dirección libre para un proyecto: si ya la usa otro, le agrega -2, -3… */
export async function uniqueProjectSlug(wanted: string, exceptId?: string) {
  const base = slugify(wanted);
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    const taken = await Project.findOne({ where: { slug }, attributes: ['id'] });
    if (!taken || taken.id === exceptId) return slug;
  }
}
