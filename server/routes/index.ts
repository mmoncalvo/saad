import { Router } from 'express';
import { ok } from '../services/response.js';
import { adminRoutes } from './admin.js';
import { authRoutes } from './auth.js';
import { contentRoutes } from './content.js';

export const apiRoutes = Router();
apiRoutes.get('/health', (_req, res) => ok(res, { status: 'ok' }));
apiRoutes.use('/content', contentRoutes);
apiRoutes.use('/auth', authRoutes);
apiRoutes.use('/admin', adminRoutes);
