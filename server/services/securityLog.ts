// Registro de eventos de seguridad: una línea JSON por evento, para buscarlos en los logs de Render.
// Nunca se registran contraseñas ni tokens.
import { config } from '../config.js';

export type SecurityEvent =
  | 'login_failed'
  | 'login_succeeded'
  | 'logout'
  | 'rate_limited'
  | 'user_created'
  | 'user_updated'
  | 'user_password_changed'
  | 'user_deleted'
  | 'reauth_failed';

export function securityLog(event: SecurityEvent, data: Record<string, unknown> = {}) {
  if (config.isTest) return;
  console.info(JSON.stringify({ type: 'security', event, at: new Date().toISOString(), ...data }));
}
