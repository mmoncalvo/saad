import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { loginSchema } from '../../shared/schemas.js';
import { config } from '../config.js';
import { asyncHandler, HttpError } from '../middleware/errorHandler.js';
import { rateLimit } from '../middleware/rateLimit.js';
import { currentUser, requireAuth, signToken } from '../middleware/requireAuth.js';
import { User } from '../models/index.js';
import { ok } from '../services/response.js';

export const authRoutes = Router();

export const userData = (user: User) => ({ id: user.id, username: user.username, createdAt: user.createdAt.toISOString() });

// Hash fijo para comparar aunque el usuario no exista y no revelar cuáles existen por el tiempo de respuesta.
const DUMMY_HASH = '$2b$12$tIw4EXiHObqO9ms/NAFp.OHqH4MmJT5hwu7RKQTRW2G7QS3lm/IhC';

export const loginMessage = 'Demasiados intentos. Probá de nuevo en 15 minutos.';
const loginLimitIp = rateLimit({ windowMs: 15 * 60 * 1000, max: config.loginRateLimit.perIp, message: loginMessage, failuresOnly: true });
const loginLimitUser = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: config.loginRateLimit.perUsername,
  message: loginMessage,
  failuresOnly: true,
  key: (req) => `user:${typeof req.body?.username === 'string' ? req.body.username.trim().toLowerCase() : ''}`,
});

authRoutes.post('/login', loginLimitIp, loginLimitUser, asyncHandler(async (req, res) => {
  const { username, password } = loginSchema.parse(req.body);
  const user = await User.unscoped().findOne({ where: { username } });
  const valid = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !valid) throw new HttpError(401, 'Usuario o contraseña incorrectos.');
  ok(res, { token: signToken(user), user: userData(user) });
}));

authRoutes.get('/me', requireAuth, asyncHandler(async (req, res) => {
  ok(res, { user: userData(currentUser(req)) });
}));
