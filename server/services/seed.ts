// Contenido inicial (provisorio hasta que el diseño aprobado traiga los textos reales) y el usuario admin/admin.
import bcrypt from 'bcryptjs';
import { Authority, Event, HistoryEntry, Project, SiteSettings, User } from '../models/index.js';

export const DEFAULT_USERNAME = 'admin';
export const DEFAULT_PASSWORD = 'admin';

export async function seedContent() {
  await User.create({ username: DEFAULT_USERNAME, passwordHash: await bcrypt.hash(DEFAULT_PASSWORD, 12) });

  // PENDIENTE: textos provisorios hasta incorporar los del diseño aprobado.
  await SiteSettings.create({
    id: 1,
    name: 'Sociedad Amigos de la Astronomía de Dolores',
    shortName: 'SAAD',
    tagline: 'Mirando el cielo austral desde Dolores',
    description: 'Sociedad Amigos de la Astronomía de Dolores: divulgación, observación y encuentro alrededor del cielo nocturno.',
    aboutIntro: 'Texto de presentación de la Sociedad Amigos de la Astronomía de Dolores (se completa con el diseño aprobado).',
  });

  const pendingEvent = {
    title: 'Evento a confirmar',
    location: 'Lugar a confirmar',
    description: 'Contenido pendiente: cargar título, fecha, hora, lugar y descripción.',
    pending: true,
  };
  await Event.bulkCreate([pendingEvent, pendingEvent]);

  await HistoryEntry.bulkCreate([
    { period: '1987–2011', title: 'Historia a completar', description: 'Contenido pendiente: falta la historia de la sociedad entre 1987 y 2011.', sortOrder: 1, pending: true },
    { period: 'Año a confirmar', title: 'Hito a completar', description: 'Contenido pendiente: faltan los años sueltos de la línea de tiempo.', sortOrder: 2, pending: true },
  ]);

  await Project.create({ title: 'Proyecto a completar', description: 'Contenido pendiente: se toma del diseño aprobado.', sortOrder: 1, pending: true });

  await Authority.bulkCreate(
    ['Presidencia', 'Secretaría', 'Tesorería'].map((role, i) => ({ role, name: 'Nombre a completar', sortOrder: i + 1, pending: true })),
  );
}

/** Una base nueva (primer arranque o deploy limpio) recibe el contenido inicial. */
export async function seedIfEmpty() {
  if (await SiteSettings.findByPk(1)) return;
  await seedContent();
  console.log(`[seed] Empty database: initial content loaded. User: ${DEFAULT_USERNAME} / ${DEFAULT_PASSWORD}`);
}
