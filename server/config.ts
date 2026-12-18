// Único lugar que lee el .env. Los valores que faltan toman un valor por defecto y
// se avisan con el prefijo [config].
import os from 'node:os';
import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const isProduction = process.env.NODE_ENV === 'production';
const isTest = process.env.NODE_ENV === 'test' || !!process.env.VITEST;

function read(name: string, fallback: string, opts: { requiredInProduction?: boolean } = {}): string {
  const value = process.env[name];
  if (value) return value;
  if (isProduction && opts.requiredInProduction) throw new Error(`[config] Missing ${name} in production`);
  if (!isTest) console.warn(`[config] ${name} is not set; using the default`);
  return fallback;
}

// ------------------------------------------------------------------ base de datos
// Una DATABASE_URL de Postgres usa Postgres. Si no, SQLite en ./database.sqlite (o
// DATABASE_PATH), que se crea solo. Producción exige DATABASE_URL, o un DATABASE_PATH
// explícito para usar SQLite a propósito. Los tests usan un SQLite temporal.
const POSTGRES_URL = /^postgres(ql)?:\/\//i;

type DatabaseConfig = { dialect: 'postgres'; url: string; ssl: boolean } | { dialect: 'sqlite'; storage: string };

function database(): DatabaseConfig {
  if (isTest) return { dialect: 'sqlite', storage: path.join(os.tmpdir(), `saad-test-${process.pid}.sqlite`) };
  const url = process.env.DATABASE_URL?.trim();
  if (url && POSTGRES_URL.test(url)) return { dialect: 'postgres', url, ssl: process.env.DATABASE_SSL === 'true' };
  if (url) console.warn('[config] DATABASE_URL is not a Postgres URL: using local SQLite');
  const sqlitePath = process.env.DATABASE_PATH?.trim();
  if (isProduction && !sqlitePath) {
    throw new Error('[config] Missing DATABASE_URL in production: set the Postgres connection string (postgres://...), or DATABASE_PATH to use SQLite on purpose');
  }
  return { dialect: 'sqlite', storage: path.resolve(sqlitePath || 'database.sqlite') };
}

const appUrl = (process.env.APP_URL?.trim() || process.env.RENDER_EXTERNAL_URL?.trim() || 'http://localhost:3000').replace(/\/$/, '');

export const config = {
  isProduction,
  isTest,
  port: Number(read('PORT', '3000')),
  database: database(),
  jwtSecret: read('JWT_SECRET', 'dev-secret-cambiar', { requiredInProduction: true }),
  /** Dirección pública del sitio. */
  appUrl,
  /** Ingresos fallidos por IP cada 15 minutos, y por usuario cada 15 minutos (adivinar contraseñas). */
  loginRateLimit: { perIp: isTest ? 1000 : 20, perUsername: isTest ? 5 : 10 },
  /** Cambios de contraseña por IP cada 15 minutos. */
  passwordRateLimit: isTest ? 1000 : 10,
  /** Orígenes que pueden llamar a la API en producción, además de la propia web. */
  corsOrigins: (process.env.CORS_ORIGINS ?? appUrl).split(',').map((s) => s.trim()).filter(Boolean),
};
