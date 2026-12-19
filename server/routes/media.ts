import { Router, type Response } from 'express';
import { asyncHandler, HttpError } from '../middleware/errorHandler.js';
import { Media } from '../models/index.js';

export const mediaRoutes = Router();

// Público: una imagen nunca cambia (reemplazar una foto crea una imagen nueva), así que se guarda en caché un año.
async function send(res: Response, id: string, thumb: boolean) {
  const media = await Media.findByPk(id, { attributes: thumb ? ['thumb', 'thumbMime'] : ['data', 'mime'] });
  if (!media) throw new HttpError(404, 'No encontrado');
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.type(thumb ? media.thumbMime : media.mime).send(thumb ? media.thumb : media.data);
}

mediaRoutes.get('/:id', asyncHandler((req, res) => send(res, req.params.id, false)));
mediaRoutes.get('/:id/thumb', asyncHandler((req, res) => send(res, req.params.id, true)));
