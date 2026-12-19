import express from 'express';
import compression from 'compression';
import cors from 'cors';
import morgan from 'morgan';
import { config } from './config.js';
import { apiRoutes } from './routes/index.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { permissionsPolicy, securityHeaders } from './middleware/security.js';

/** POST /api/admin/media, como lo resuelve el router de Express (sin distinguir mayúsculas ni la barra final). */
export const MEDIA_UPLOAD_PATH = /^\/api\/admin\/media\/?$/i;
const isMediaUpload = (req: express.Request) => req.method === 'POST' && MEDIA_UPLOAD_PATH.test(req.path);

/** Arma la app de Express con la API. server.ts agrega Vite o los archivos estáticos. */
export function createApp({ scriptHashes = [] as string[] } = {}) {
  const app = express();
  app.disable('x-powered-by');
  // Detrás del proxy de Render: IP real de cada cliente (para los límites de intentos).
  if (config.isProduction) app.set('trust proxy', 1);
  app.use(securityHeaders({ scriptHashes }));
  app.use(permissionsPolicy);
  app.use(compression());
  // Solo se registran las peticiones a la API (no los archivos que sirve Vite).
  if (!config.isTest) app.use(morgan('dev', { skip: (req) => !req.originalUrl.startsWith('/api') }));
  app.use('/api', cors({ origin: config.isProduction ? config.corsOrigins : true }));
  // Las fotos del panel (hasta 8 MB en base64) se leen recién después de comprobar la sesión, en su propia ruta
  // (server/routes/admin.ts): así nadie puede hacer que el servidor lea cuerpos grandes sin estar autenticado.
  const json = express.json({ limit: '100kb' });
  app.use((req, res, next) => (isMediaUpload(req) ? next() : json(req, res, next)));
  app.use('/api', apiRoutes);
  app.use('/api', notFound);
  app.use('/api', errorHandler);
  return app;
}
