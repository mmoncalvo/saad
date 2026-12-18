// Eventos de Socket.IO. El servidor avisa cada cambio de contenido; las páginas abiertas lo vuelven a pedir.
export interface ServerToClientEvents {
  'content:changed': () => void;
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface ClientToServerEvents {}
