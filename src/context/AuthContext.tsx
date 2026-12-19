import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { AdminUser, Session } from '@shared/types';
import { api, ApiError, getToken, setToken, setUnauthorizedHandler } from '@/api';

interface AuthState {
  user: AdminUser | null;
  isLoading: boolean;
  signIn: (session: Session) => void;
  /** Olvida la sesión en este navegador (por ejemplo, después de un 401). */
  signOut: () => void;
  /** Cierra la sesión también en el servidor: el token deja de valer aunque alguien lo haya copiado. */
  logOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(!!getToken());

  const signOut = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  const logOut = useCallback(async () => {
    try {
      await api('/auth/logout', { method: 'POST' });
    } catch {
      /* sin conexión o sesión ya vencida: igual se cierra acá */
    }
    signOut();
  }, [signOut]);

  const signIn = useCallback((session: Session) => {
    setToken(session.token);
    setUser(session.user);
  }, []);

  // Una sesión vencida (o una contraseña cambiada en otro lado) cierra la sesión en la próxima petición.
  useEffect(() => {
    setUnauthorizedHandler(signOut);
    return () => setUnauthorizedHandler(null);
  }, [signOut]);

  useEffect(() => {
    if (!getToken()) return;
    // /auth/me devuelve un token renovado: una sesión que se usa no vence.
    api<Session>('/auth/me')
      .then(({ user, token }) => {
        setToken(token);
        setUser(user);
      })
      .catch((err) => {
        if (err instanceof ApiError && err.status === 401) signOut();
      })
      .finally(() => setIsLoading(false));
  }, [signOut]);

  const value = useMemo(() => ({ user, isLoading, signIn, signOut, logOut }), [user, isLoading, signIn, signOut, logOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
