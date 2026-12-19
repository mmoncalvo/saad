// Punto de entrada: Express sirve la API en /api y la web en el mismo puerto.
// En desarrollo monta Vite como middleware; en producción sirve dist/.
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs/promises';
import express from 'express';
import { config } from './server/config.js';
import { initDb } from './server/db.js';
import { createApp } from './server/app.js';
import { initRealtime } from './server/services/realtime.js';
import { inlineScriptHashes } from './server/middleware/security.js';

const root = path.dirname(fileURLToPath(import.meta.url));

async function main() {
  await initDb();
  const dist = path.join(root, 'dist');
  const html = config.isProduction ? await fs.readFile(path.join(dist, 'index.html'), 'utf8') : '';
  const app = createApp({ scriptHashes: inlineScriptHashes(html) });

  if (config.isProduction) {
    app.use(express.static(dist, { index: false }));
    app.get(/^(?!\/api(\/|$)).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({ server: { middlewareMode: true, hmr: { port: config.port + 20000 } }, appType: 'spa' });
    app.use(vite.middlewares);
  }

  // Socket.IO comparte el servidor HTTP, así funciona en el mismo puerto en desarrollo y en Render.
  const server = createServer(app);
  initRealtime(server);
  server.listen(config.port, config.host, () => {
    console.log(`saad listening on http://localhost:${config.port}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
