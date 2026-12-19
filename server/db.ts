import 'reflect-metadata';
import fs from 'node:fs';
import path from 'node:path';
import { Sequelize } from 'sequelize-typescript';
import { config } from './config.js';
import { models } from './models/index.js';

const db = config.database;
if (db.dialect === 'sqlite') fs.mkdirSync(path.dirname(db.storage), { recursive: true });

export const isPostgres = db.dialect === 'postgres';

export const sequelize =
  db.dialect === 'postgres'
    ? new Sequelize(db.url, {
        dialect: 'postgres',
        logging: false,
        models,
        define: { underscored: true },
        // Las conexiones externas de Render necesitan TLS; las internas no. El certificado siempre se verifica
        // (DATABASE_SSL_CA para una autoridad propia), así nadie en el camino puede hacerse pasar por la base.
        dialectOptions: db.ssl ? { ssl: { require: true, rejectUnauthorized: true, ...(db.sslCa && { ca: db.sslCa }) } } : {},
      })
    : new Sequelize({ dialect: 'sqlite', storage: db.storage, logging: false, models, define: { underscored: true } });

/**
 * Crea las tablas que falten. En Postgres también ajusta columnas (alter); en SQLite no,
 * porque alter recrea las tablas y rompe las claves foráneas. Un cambio de esquema en SQLite
 * se aplica con `npm run db:seed`, que reinicia todo.
 * Una base sin la fila de datos generales recibe el contenido inicial (y el usuario admin).
 */
export async function initDb(opts: { reset?: boolean } = {}) {
  await sequelize.authenticate();
  if (opts.reset) {
    await sequelize.getQueryInterface().dropAllTables();
    await sequelize.sync();
    return;
  }
  await sequelize.sync(isPostgres ? { alter: true } : {});
  const { seedIfEmpty } = await import('./services/seed.js');
  await seedIfEmpty();
}
