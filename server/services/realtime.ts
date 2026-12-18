// Socket.IO en el mismo servidor HTTP que la API. El sitio es público, así que no hay autenticación
// en la conexión: cada página abierta se entera de los cambios y vuelve a pedir /api/content.
import type { Server as HttpServer } from 'node:http';
import { Server } from 'socket.io';
import type { ClientToServerEvents, ServerToClientEvents } from '../../shared/realtime.js';
import { config } from '../config.js';

let io: Server<ClientToServerEvents, ServerToClientEvents> | null = null;

export function initRealtime(server: HttpServer) {
  io = new Server(server, { cors: { origin: config.isProduction ? config.corsOrigins : true } });
  return io;
}

/** Se llama después de cada cambio guardado en el panel. */
export function emitContentChanged() {
  io?.emit('content:changed');
}

export function closeRealtime() {
  return new Promise<void>((resolve) => (io ? io.close(() => resolve()) : resolve()));
}
