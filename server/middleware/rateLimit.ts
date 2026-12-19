import type { NextFunction, Request, Response } from 'express';
import { securityLog } from '../services/securityLog.js';

interface RateLimitOptions {
  windowMs: number;
  max: number;
  message: string;
  /** Qué se cuenta junto. Por defecto, la IP del cliente. */
  key?: (req: Request) => string;
  /**
   * Descuenta las peticiones que salen bien, así quien acierta no gasta intentos. Se cuentan igual al llegar:
   * si se contaran al terminar, muchas peticiones simultáneas pasarían todas antes de que el contador suba.
   */
  failuresOnly?: boolean;
  /** Nombre para el registro de seguridad cuando se frena a alguien. */
  name?: string;
}

/** Límite simple en memoria (por IP por defecto). Alcanza para un solo proceso. */
export function rateLimit({ windowMs, max, message, key = (req) => req.ip ?? 'unknown', failuresOnly = false, name = 'rate-limit' }: RateLimitOptions) {
  const hits = new Map<string, { count: number; resetAt: number }>();
  let lastSweep = 0;

  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    // Cada tanto (como mucho una vez por minuto) se borran las entradas vencidas, para que el mapa no crezca sin límite.
    if (hits.size > 10_000 && now - lastSweep > 60_000) {
      lastSweep = now;
      for (const [id, entry] of hits) if (entry.resetAt < now) hits.delete(id);
    }

    const id = key(req);
    let entry = hits.get(id);
    if (!entry || entry.resetAt < now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(id, entry);
    }
    if (entry.count >= max) {
      securityLog('rate_limited', { limit: name, ip: req.ip, path: req.originalUrl });
      return res.status(429).json({ success: false, error: message });
    }

    entry.count += 1;
    if (failuresOnly) {
      const counted = entry;
      res.on('finish', () => {
        if (res.statusCode < 400 && counted.count > 0) counted.count -= 1;
      });
    }
    next();
  };
}
