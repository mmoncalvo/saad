import { Router, type Request } from 'express';
import bcrypt from 'bcryptjs';
import { loginSchema } from '../../shared/schemas.js';
import { config } from '../config.js';
import { asyncHandler, HttpError } from '../middleware/errorHandler.js';
import { rateLimit } from '../middleware/rateLimit.js';
import { currentUser, requireAuth, signToken } from '../middleware/requireAuth.js';
import { User } from '../models/index.js';
import { ok } from '../services/response.js';
import { securityLog } from '../services/securityLog.js';

export const authRoutes = Router();
// Las respuestas llevan tokens: nunca se guardan en la caché del navegador ni de un proxy.
authRoutes.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

export const userData = (user: User) => ({ id: user.id, username: user.username, createdAt: user.createdAt.toISOString() });

// Hash fijo para comparar aunque el usuario no exista y no revelar cuáles existen por el tiempo de respuesta.
const DUMMY_HASH = '$2b$12$tIw4EXiHObqO9ms/NAFp.OHqH4MmJT5hwu7RKQTRW2G7QS3lm/IhC';

export const loginMessage = 'Demasiados intentos. Probá de nuevo en 15 minutos.';
const window15 = 15 * 60 * 1000;
const usernameOf = (req: Request) => (typeof req.body?.username === 'string' ? req.body.username.trim().toLowerCase().slice(0, 100) : '');
const loginLimitIp = rateLimit({ name: 'login-ip', windowMs: window15, max: config.loginRateLimit.perIp, message: loginMessage, failuresOnly: true });
// Por usuario desde la misma IP: frena a quien adivina, sin dejar afuera al dueño que entra desde otro lado.
const loginLimitUserIp = rateLimit({
  name: 'login-user-ip',
  windowMs: window15,
  max: config.loginRateLimit.perUserIp,
  message: loginMessage,
  failuresOnly: true,
  key: (req) => `user:${usernameOf(req)}:${req.ip ?? 'unknown'}`,
});
// Por usuario en total, más alto: un ataque repartido entre muchas IP.
const loginLimitUser = rateLimit({
  name: 'login-user',
  windowMs: window15,
  max: config.loginRateLimit.perUsername,
  message: loginMessage,
  failuresOnly: true,
  key: (req) => `user:${usernameOf(req)}`,
});

authRoutes.post('/login', loginLimitIp, loginLimitUserIp, loginLimitUser, asyncHandler(async (req, res) => {
  const { username, password } = loginSchema.parse(req.body);
  const user = await User.unscoped().findOne({ where: { username } });
  const valid = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !valid) {
    securityLog('login_failed', { username: username.slice(0, 100), ip: req.ip });
    throw new HttpError(401, 'Usuario o contraseña incorrectos.');
  }
  securityLog('login_succeeded', { userId: user.id, username: user.username, ip: req.ip });
  ok(res, { token: signToken(user), user: userData(user) });
}));

// Al abrir el panel se renueva el token: una sesión que se usa no vence, una abandonada sí (ver SESSION_DAYS).
authRoutes.get('/me', requireAuth, asyncHandler(async (req, res) => {
  const user = currentUser(req);
  ok(res, { user: userData(user), token: signToken(user) });
}));

// Cerrar sesión invalida el token en el servidor (y las sesiones de ese usuario en otros dispositivos):
// un token copiado deja de servir aunque todavía no haya vencido.
authRoutes.post('/logout', requireAuth, asyncHandler(async (req, res) => {
  const user = currentUser(req);
  await User.increment('tokenVersion', { where: { id: user.id } });
  securityLog('logout', { userId: user.id, username: user.username, ip: req.ip });
  ok(res, null);
}));
