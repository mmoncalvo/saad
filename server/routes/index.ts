import { Router } from 'express';
import { ok } from '../services/response.js';
import { adminRoutes } from './admin.js';
import { authRoutes } from './auth.js';
import { contentRoutes } from './content.js';
import { mediaRoutes } from './media.js';

export const apiRoutes = Router();
apiRoutes.get('/health', (_req, res) => ok(res, { status: 'ok' }));
apiRoutes.use('/content', contentRoutes);
apiRoutes.use('/media', mediaRoutes);
apiRoutes.use('/auth', authRoutes);
apiRoutes.use('/admin', adminRoutes);
