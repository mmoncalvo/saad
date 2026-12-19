import express from 'express';
import compression from 'compression';
import cors from 'cors';
import morgan from 'morgan';
import { config } from './config.js';
import { apiRoutes } from './routes/index.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { permissionsPolicy, securityHeaders } from './middleware/security.js';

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
  // Las fotos del panel llegan ya reducidas, en base64: es la única ruta con un límite mayor.
  app.use('/api/admin/media', express.json({ limit: '8mb' }));
  app.use(express.json({ limit: '100kb' }));
  app.use('/api', apiRoutes);
  app.use('/api', notFound);
  app.use('/api', errorHandler);
  return app;
}
