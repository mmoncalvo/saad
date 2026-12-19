// API del panel: todas las rutas exigen sesión. Cada cambio de contenido se avisa a las páginas abiertas.
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { entityConfig, entityKinds, type EntityKind } from '../../shared/entities.js';
import { contactSchema, entitySchemas, moveSchema, newUserSchema, settingsSchema, userUpdateSchema } from '../../shared/schemas.js';
import type { Overview, UserUpdateResult } from '../../shared/types.js';
import { sequelize } from '../db.js';
import { asyncHandler, HttpError } from '../middleware/errorHandler.js';
import { rateLimit } from '../middleware/rateLimit.js';
import { config } from '../config.js';
import { currentUser, requireAuth, signToken } from '../middleware/requireAuth.js';
import { SiteSettings, User } from '../models/index.js';
import { entityModel, entityOrder, getSettings, listEntity, uniqueProjectSlug } from '../services/content.js';
import { assertMediaExists, removeUnusedMedia, saveMedia, uploadSchema } from '../services/media.js';
import { emitContentChanged } from '../services/realtime.js';
import { ok } from '../services/response.js';
import { DEFAULT_PASSWORD } from '../services/seed.js';
import { loginMessage, userData } from './auth.js';

export const adminRoutes = Router();
adminRoutes.use(requireAuth);

const kindParam = (value: string): EntityKind => {
  const parsed = z.enum(entityKinds).safeParse(value);
  if (!parsed.success) throw new HttpError(404, 'No encontrado');
  return parsed.data;
};

// ---------- Resumen ----------

adminRoutes.get('/overview', asyncHandler(async (req, res) => {
  const kinds = ['events', 'periods', 'history', 'authorities', 'projects', 'gallery'] as const;
  const sections = await Promise.all(
    kinds.map(async (kind) => {
      const Entity = entityModel(kind);
      const [total, pending] = await Promise.all([Entity.count(), Entity.count({ where: { pending: true } })]);
      return { kind, total, pending };
    }),
  );
  const me = await User.unscoped().findByPk(currentUser(req).id);
  const defaultPassword = !!me && (await bcrypt.compare(DEFAULT_PASSWORD, me.passwordHash));
  ok(res, { sections, defaultPassword } satisfies Overview);
}));

// ---------- Datos generales y contacto ----------

adminRoutes.get('/settings', asyncHandler(async (_req, res) => ok(res, await getSettings())));

adminRoutes.put('/settings', asyncHandler(async (req, res) => {
  await SiteSettings.update(settingsSchema.parse(req.body), { where: { id: 1 } });
  emitContentChanged();
  ok(res, await getSettings());
}));

adminRoutes.put('/contact', asyncHandler(async (req, res) => {
  await SiteSettings.update(contactSchema.parse(req.body), { where: { id: 1 } });
  emitContentChanged();
  ok(res, await getSettings());
}));

// ---------- Listados editables ----------

adminRoutes.get('/entities/:kind', asyncHandler(async (req, res) => {
  ok(res, await listEntity(kindParam(req.params.kind)));
}));

adminRoutes.post('/entities/:kind', asyncHandler(async (req, res) => {
  const kind = kindParam(req.params.kind);
  const values: Record<string, unknown> = entitySchemas[kind].parse(req.body);
  if (kind === 'projects') values.slug = await uniqueProjectSlug(String(values.slug || values.title));
  if (kind === 'gallery') await assertMediaExists(String(values.imageId));
  const Entity = entityModel(kind);
  // Lo nuevo de un listado ordenado va al final.
  if (entityConfig[kind].sortable) values.sortOrder = ((await Entity.max<number, InstanceType<typeof Entity>>('sortOrder')) ?? 0) + 1;
  const item = await Entity.create(values);
  emitContentChanged();
  ok(res, { id: item.id }, 201);
}));

adminRoutes.put('/entities/:kind/:id', asyncHandler(async (req, res) => {
  const kind = kindParam(req.params.kind);
  const values: Record<string, unknown> = entitySchemas[kind].parse(req.body);
  if (kind === 'projects') values.slug = await uniqueProjectSlug(String(values.slug || values.title), req.params.id);
  if (kind === 'gallery') await assertMediaExists(String(values.imageId));
  const [count] = await entityModel(kind).update(values, { where: { id: req.params.id } });
  if (count === 0) throw new HttpError(404, 'El elemento ya no existe.');
  if (kind === 'gallery') await removeUnusedMedia();
  emitContentChanged();
  ok(res, { id: req.params.id });
}));

adminRoutes.delete('/entities/:kind/:id', asyncHandler(async (req, res) => {
  const kind = kindParam(req.params.kind);
  await entityModel(kind).destroy({ where: { id: req.params.id } });
  if (kind === 'gallery') await removeUnusedMedia();
  emitContentChanged();
  ok(res, null);
}));

adminRoutes.post('/entities/:kind/:id/move', asyncHandler(async (req, res) => {
  const kind = kindParam(req.params.kind);
  const { direction } = moveSchema.parse(req.body);
  if (!entityConfig[kind].sortable) throw new HttpError(400, 'Este listado no se ordena a mano.');

  const Entity = entityModel(kind);
  const rows = await Entity.findAll({ attributes: ['id'], order: entityOrder(kind) });
  const index = rows.findIndex((r) => r.id === req.params.id);
  const target = direction === 'up' ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= rows.length) return ok(res, { moved: false });

  [rows[index], rows[target]] = [rows[target], rows[index]];
  // Se renumera todo el listado para que el orden quede siempre consecutivo.
  await sequelize.transaction(async (transaction) => {
    for (const [i, row] of rows.entries()) await Entity.update({ sortOrder: i + 1 }, { where: { id: row.id }, transaction });
  });
  emitContentChanged();
  ok(res, { moved: true });
}));

// ---------- Imágenes ----------

// Sube una foto (ya reducida por el navegador). Queda sin usar hasta que se guarda el formulario.
adminRoutes.post('/media', asyncHandler(async (req, res) => {
  ok(res, await saveMedia(uploadSchema.parse(req.body)), 201);
}));

// ---------- Usuarios ----------

adminRoutes.get('/users', asyncHandler(async (_req, res) => {
  const users = await User.findAll({ order: [['username', 'ASC']] });
  ok(res, users.map(userData));
}));

adminRoutes.post('/users', asyncHandler(async (req, res) => {
  const { username, password } = newUserSchema.parse(req.body);
  if (await User.findOne({ where: { username } })) throw new HttpError(409, 'Ese usuario ya existe.', { username: 'Ya existe' });
  const user = await User.create({ username, passwordHash: await bcrypt.hash(password, 12) });
  ok(res, userData(user), 201);
}));

// Al cambiar la contraseña se cierran todas las sesiones de ese usuario. Para la propia se pide la actual
// (una sesión robada no puede dejar afuera a su dueño) y la sesión de quien edita sigue con un token nuevo.
const passwordLimit = rateLimit({ windowMs: 15 * 60 * 1000, max: config.passwordRateLimit, message: loginMessage, failuresOnly: true });

adminRoutes.put('/users/:id', passwordLimit, asyncHandler(async (req, res) => {
  const { username, currentPassword, password } = userUpdateSchema.parse(req.body);
  const user = await User.unscoped().findByPk(req.params.id);
  if (!user) throw new HttpError(404, 'El usuario ya no existe.');
  const isSelf = user.id === currentUser(req).id;

  if (password && isSelf && !(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw new HttpError(400, 'Revisá los campos marcados.', { currentPassword: currentPassword ? 'Incorrecta' : 'Obligatoria para cambiar tu contraseña' });
  }
  if (username !== user.username && (await User.findOne({ where: { username } }))) {
    throw new HttpError(409, 'Ese usuario ya existe.', { username: 'Ya existe' });
  }

  await user.update({
    username,
    ...(password && { passwordHash: await bcrypt.hash(password, 12), tokenVersion: user.tokenVersion + 1 }),
  });
  ok(res, {
    user: userData(user),
    passwordChanged: !!password,
    ...(isSelf && { token: signToken(user) }),
  } satisfies UserUpdateResult);
}));

adminRoutes.delete('/users/:id', asyncHandler(async (req, res) => {
  if (req.params.id === currentUser(req).id) throw new HttpError(400, 'No podés eliminar tu propio usuario.');
  if ((await User.count()) <= 1) throw new HttpError(400, 'Tiene que quedar al menos un usuario.');
  await User.destroy({ where: { id: req.params.id } });
  ok(res, null);
}));

