// Única conexión Socket.IO de la web. El servidor solo avisa cambios de contenido, a todos.
import { useEffect, useRef } from 'react';
import { io, type Socket } from 'socket.io-client';
import type { ClientToServerEvents, ServerToClientEvents } from '@shared/realtime';
import { BASE } from '@/api';

type AppSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

let socket: AppSocket | null = null;

function getSocket(): AppSocket {
  socket ??= io(BASE || undefined);
  return socket;
}

/**
 * Llama a `onChange` cuando el panel guarda un cambio, y al reconectarse (pudo perderse un aviso
 * mientras la conexión estaba caída), para que la página recargue sus datos sin refrescarse.
 */
export function useContentChanges(onChange: () => void) {
  const callback = useRef(onChange);
  useEffect(() => {
    callback.current = onChange;
  });

  useEffect(() => {
    const s = getSocket();
    const handle = () => callback.current();
    let connectedBefore = s.connected;
    const onConnect = () => {
      if (connectedBefore) handle();
      connectedBefore = true;
    };
    s.on('content:changed', handle);
    s.on('connect', onConnect);
    return () => {
      s.off('content:changed', handle);
      s.off('connect', onConnect);
    };
  }, []);
}
