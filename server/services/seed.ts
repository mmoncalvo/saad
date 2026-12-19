// Carga el contenido inicial (ver initialContent.ts) y el usuario admin: con contraseña admin en desarrollo,
// y con ADMIN_PASSWORD en producción (nunca una contraseña conocida en un sitio público).
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { config } from '../config.js';
import { Authority, Event, GalleryPhoto, HistoryEntry, Link, Media, Period, Project, SiteSettings, User } from '../models/index.js';
import {
  initialAuthorities,
  initialEvents,
  initialGallery,
  initialHistory,
  initialLinks,
  initialPeriods,
  initialProjects,
  initialSettings,
} from './initialContent.js';

export const DEFAULT_USERNAME = 'admin';
/** Contraseña de desarrollo. El panel avisa si un usuario la sigue usando. */
export const DEFAULT_PASSWORD = 'admin';

/** Numera los elementos en el orden en que vienen. */
const ordered = <T extends object>(rows: T[]) => rows.map((row, i) => ({ ...row, sortOrder: i + 1 }));

const galleryDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../seed-media/gallery');

/** Carga las fotos iniciales de la galería y lo anota, para no volver a cargarlas si después se borran. */
async function seedGallery() {
  for (const { file, width, height, ...photo } of initialGallery) {
    const [data, thumb] = await Promise.all([
      fs.readFile(path.join(galleryDir, `${file}.webp`)),
      fs.readFile(path.join(galleryDir, `${file}.thumb.webp`)),
    ]);
    const media = await Media.create({ mime: 'image/webp', data, thumbMime: 'image/webp', thumb, width, height });
    await GalleryPhoto.create({ ...photo, imageId: media.id });
  }
  await SiteSettings.update({ gallerySeeded: true }, { where: { id: 1 } });
}

export async function seedContent() {
  if (!config.adminPassword) {
    throw new Error('[seed] Missing ADMIN_PASSWORD in production: set it to create the first user (admin) of an empty database');
  }
  await User.create({ username: DEFAULT_USERNAME, passwordHash: await bcrypt.hash(config.adminPassword, 12) });
  await SiteSettings.create({ id: 1, ...initialSettings });
  await Event.bulkCreate(initialEvents);
  await Period.bulkCreate(ordered(initialPeriods));
  await HistoryEntry.bulkCreate(ordered(initialHistory));
  await Authority.bulkCreate(ordered(initialAuthorities));
  await Project.bulkCreate(ordered(initialProjects));
  await Link.bulkCreate(ordered(initialLinks));
  await seedGallery();
}

/** Una base nueva (primer arranque o deploy limpio) recibe el contenido inicial. */
export async function seedIfEmpty() {
  const settings = await SiteSettings.findByPk(1);
  if (settings) {
    // Una base anterior a la galería recibe sus fotos iniciales una sola vez.
    if (!settings.gallerySeeded) await seedGallery();
    return;
  }
  await seedContent();
  console.log(`[seed] Empty database: initial content loaded. User: ${DEFAULT_USERNAME}${config.isProduction ? ' (password from ADMIN_PASSWORD)' : ` / ${config.adminPassword}`}`);
}
