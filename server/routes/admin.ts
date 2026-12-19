// API del panel: todas las rutas exigen sesión. Cada cambio de contenido se avisa a las páginas abiertas.
import express, { Router, type Request } from 'express';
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
import { securityLog } from '../services/securityLog.js';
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
// El cuerpo grande se lee recién acá, con la sesión ya comprobada (ver server/app.ts). Cada subida limpia
// las imágenes huérfanas viejas, y hay un tope por usuario, así nadie puede llenar la base subiendo sin guardar.
const uploadLimit = rateLimit({
  name: 'media-upload',
  windowMs: 60 * 60 * 1000,
  max: config.uploadRateLimit,
  message: 'Subiste demasiadas fotos seguidas. Probá de nuevo en un rato.',
  key: (req) => `upload:${currentUser(req).id}`,
});

adminRoutes.post('/media', uploadLimit, express.json({ limit: '8mb' }), asyncHandler(async (req, res) => {
  const media = await saveMedia(uploadSchema.parse(req.body));
  await removeUnusedMedia();
  ok(res, media, 201);
}));

// ---------- Usuarios ----------

adminRoutes.get('/users', asyncHandler(async (_req, res) => {
  const users = await User.findAll({ order: [['username', 'ASC']] });
  ok(res, users.map(userData));
}));

// Crear usuarios y cambiar contraseñas (la propia o la de otro) piden la contraseña de quien edita:
// una sesión robada no alcanza para dejar afuera a los demás ni para sumar un usuario propio.
const passwordLimit = rateLimit({ name: 'reauth', windowMs: 15 * 60 * 1000, max: config.passwordRateLimit, message: loginMessage, failuresOnly: true });

async function confirmEditorPassword(req: Request, currentPassword: string, missingMessage: string) {
  const editor = await User.unscoped().findByPk(currentUser(req).id);
  if (editor && currentPassword && (await bcrypt.compare(currentPassword, editor.passwordHash))) return;
  if (currentPassword) securityLog('reauth_failed', { userId: currentUser(req).id, ip: req.ip, path: req.originalUrl });
  throw new HttpError(400, 'Revisá los campos marcados.', { currentPassword: currentPassword ? 'Incorrecta' : missingMessage });
}

adminRoutes.post('/users', passwordLimit, asyncHandler(async (req, res) => {
  const { username, password, currentPassword } = newUserSchema.parse(req.body);
  await confirmEditorPassword(req, currentPassword, 'Ingresá tu contraseña para confirmar');
  if (await User.findOne({ where: { username } })) throw new HttpError(409, 'Ese usuario ya existe.', { username: 'Ya existe' });
  const user = await User.create({ username, passwordHash: await bcrypt.hash(password, 12) });
  securityLog('user_created', { by: currentUser(req).id, userId: user.id, username: user.username, ip: req.ip });
  ok(res, userData(user), 201);
}));

// Al cambiar la contraseña se cierran todas las sesiones de ese usuario; la de quien edita su propia
// contraseña sigue con un token nuevo.
adminRoutes.put('/users/:id', passwordLimit, asyncHandler(async (req, res) => {
  const { username, currentPassword, password } = userUpdateSchema.parse(req.body);
  const user = await User.unscoped().findByPk(req.params.id);
  if (!user) throw new HttpError(404, 'El usuario ya no existe.');
  const isSelf = user.id === currentUser(req).id;

  if (password) {
    await confirmEditorPassword(req, currentPassword, isSelf ? 'Obligatoria para cambiar tu contraseña' : 'Ingresá tu contraseña para confirmar');
  }
  if (username !== user.username && (await User.findOne({ where: { username } }))) {
    throw new HttpError(409, 'Ese usuario ya existe.', { username: 'Ya existe' });
  }

  const previousUsername = user.username;
  await user.update({
    username,
    ...(password && { passwordHash: await bcrypt.hash(password, 12), tokenVersion: user.tokenVersion + 1 }),
  });
  if (password) securityLog('user_password_changed', { by: currentUser(req).id, userId: user.id, username: user.username, ip: req.ip });
  if (username !== previousUsername) securityLog('user_updated', { by: currentUser(req).id, userId: user.id, from: previousUsername, to: username, ip: req.ip });
  ok(res, {
    user: userData(user),
    passwordChanged: !!password,
    ...(isSelf && { token: signToken(user) }),
  } satisfies UserUpdateResult);
}));

adminRoutes.delete('/users/:id', asyncHandler(async (req, res) => {
  if (req.params.id === currentUser(req).id) throw new HttpError(400, 'No podés eliminar tu propio usuario.');
  // Contar y borrar en una transacción: dos bajas simultáneas no pueden dejar el panel sin usuarios.
  const deleted = await sequelize.transaction(async (transaction) => {
    const users = await User.findAll({ attributes: ['id'], transaction, lock: transaction.LOCK.UPDATE });
    if (users.length <= 1) throw new HttpError(400, 'Tiene que quedar al menos un usuario.');
    return User.destroy({ where: { id: req.params.id }, transaction });
  });
  if (deleted) securityLog('user_deleted', { by: currentUser(req).id, userId: req.params.id, ip: req.ip });
  ok(res, null);
}));

