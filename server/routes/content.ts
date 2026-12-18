import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import { getSiteContent } from '../services/content.js';
import { ok } from '../services/response.js';

export const contentRoutes = Router();

// Público: todo lo que muestra el sitio. Sin caché, así cada recarga trae lo último.
contentRoutes.get('/', asyncHandler(async (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  ok(res, await getSiteContent());
}));
