import type { NextFunction, Request, Response } from 'express';

interface RateLimitOptions {
  windowMs: number;
  max: number;
  message: string;
  /** Qué se cuenta junto. Por defecto, la IP del cliente. */
  key?: (req: Request) => string;
  /** Cuenta solo las peticiones que terminan en error (4xx/5xx), así quien acierta nunca queda frenado. */
  failuresOnly?: boolean;
}

/** Límite simple en memoria (por IP por defecto). Alcanza para un solo proceso. */
export function rateLimit({ windowMs, max, message, key = (req) => req.ip ?? 'unknown', failuresOnly = false }: RateLimitOptions) {
  const hits = new Map<string, { count: number; resetAt: number }>();

  const count = (id: string, now: number) => {
    const entry = hits.get(id);
    if (!entry || entry.resetAt < now) hits.set(id, { count: 1, resetAt: now + windowMs });
    else entry.count += 1;
  };

  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    // Cada tanto se borran las entradas vencidas, para que el mapa no crezca sin límite.
    if (hits.size > 10_000) for (const [id, entry] of hits) if (entry.resetAt < now) hits.delete(id);

    const id = key(req);
    const entry = hits.get(id);
    const current = entry && entry.resetAt >= now ? entry.count : 0;

    if (failuresOnly) {
      if (current >= max) return res.status(429).json({ success: false, error: message });
      res.on('finish', () => {
        if (res.statusCode >= 400) count(id, Date.now());
      });
      return next();
    }

    count(id, now);
    if (current + 1 > max) return res.status(429).json({ success: false, error: message });
    next();
  };
}
