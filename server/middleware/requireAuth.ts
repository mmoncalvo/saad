import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { User } from '../models/index.js';
import { HttpError } from './errorHandler.js';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

interface TokenPayload {
  id: string;
  /** User.tokenVersion al firmar el token. */
  v: number;
}

/** Una sesión sin usar vence a los 7 días; abrir el panel la renueva (GET /api/auth/me). */
const SESSION_DAYS = 7;

export function signToken(user: User): string {
  const payload: TokenPayload = { id: user.id, v: user.tokenVersion };
  return jwt.sign(payload, config.jwtSecret, { expiresIn: `${SESSION_DAYS}d` });
}

/** Exige el token Bearer y completa req.user. */
export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
    if (!token) throw new HttpError(401, 'Iniciá sesión para continuar');

    let payload: TokenPayload;
    try {
      payload = jwt.verify(token, config.jwtSecret) as TokenPayload;
    } catch {
      throw new HttpError(401, 'Tu sesión venció, iniciá sesión de nuevo');
    }

    // Un usuario eliminado o una contraseña cambiada cierran la sesión.
    const user = await User.findByPk(payload.id);
    if (!user || user.tokenVersion !== payload.v) throw new HttpError(401, 'Tu sesión venció, iniciá sesión de nuevo');

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

/** Usuario de la sesión en una ruta protegida con requireAuth. */
export function currentUser(req: Request): User {
  if (!req.user) throw new HttpError(401, 'Iniciá sesión para continuar');
  return req.user;
}
