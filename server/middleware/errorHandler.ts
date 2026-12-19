import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { ValidationError } from 'sequelize';
import { ZodError } from 'zod';

export class HttpError extends Error {
  constructor(public status: number, message: string, public fields?: Record<string, string>) {
    super(message);
  }
}

/** Express 4 no atrapa errores de handlers async: los pasa a errorHandler. */
export function asyncHandler(fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
}

export function notFound(_req: Request, res: Response) {
  res.status(404).json({ success: false, error: 'No encontrado' });
}

/** Primer mensaje de cada campo, para que los formularios los marquen. */
function fieldErrors(err: ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = String(issue.path[0] ?? '');
    if (key) fields[key] ??= issue.message;
  }
  return fields;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof HttpError) return res.status(err.status).json({ success: false, error: err.message, fields: err.fields });
  if (err instanceof ZodError) return res.status(400).json({ success: false, error: 'Revisá los campos marcados.', fields: fieldErrors(err) });
  if (err instanceof ValidationError) return res.status(400).json({ success: false, error: 'Datos inválidos' });
  if (err instanceof SyntaxError) return res.status(400).json({ success: false, error: 'JSON inválido' });
  // Errores de body-parser y similares (cuerpo demasiado grande, codificación no admitida): traen su propio 4xx.
  const status = (err as { status?: unknown; expose?: unknown } | null)?.status;
  if (typeof status === 'number' && status >= 400 && status < 500 && (err as { expose?: unknown }).expose) {
    return res.status(status).json({ success: false, error: status === 413 ? 'El contenido es demasiado grande.' : 'Petición inválida' });
  }
  console.error(err);
  res.status(500).json({ success: false, error: 'Error interno' });
}
