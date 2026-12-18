// Carga el contenido inicial (ver initialContent.ts) y el usuario admin/admin.
import bcrypt from 'bcryptjs';
import { Authority, Event, HistoryEntry, Link, Period, Project, SiteSettings, User } from '../models/index.js';
import {
  initialAuthorities,
  initialEvents,
  initialHistory,
  initialLinks,
  initialPeriods,
  initialProjects,
  initialSettings,
} from './initialContent.js';

export const DEFAULT_USERNAME = 'admin';
export const DEFAULT_PASSWORD = 'admin';

/** Numera los elementos en el orden en que vienen. */
const ordered = <T extends object>(rows: T[]) => rows.map((row, i) => ({ ...row, sortOrder: i + 1 }));

export async function seedContent() {
  await User.create({ username: DEFAULT_USERNAME, passwordHash: await bcrypt.hash(DEFAULT_PASSWORD, 12) });
  await SiteSettings.create({ id: 1, ...initialSettings });
  await Event.bulkCreate(initialEvents);
  await Period.bulkCreate(ordered(initialPeriods));
  await HistoryEntry.bulkCreate(ordered(initialHistory));
  await Authority.bulkCreate(ordered(initialAuthorities));
  await Project.bulkCreate(ordered(initialProjects));
  await Link.bulkCreate(ordered(initialLinks));
}

/** Una base nueva (primer arranque o deploy limpio) recibe el contenido inicial. */
export async function seedIfEmpty() {
  if (await SiteSettings.findByPk(1)) return;
  await seedContent();
  console.log(`[seed] Empty database: initial content loaded. User: ${DEFAULT_USERNAME} / ${DEFAULT_PASSWORD}`);
}
