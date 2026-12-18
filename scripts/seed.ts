// Reinicia la base: borra todas las tablas y carga el contenido inicial con el usuario admin/admin.
// Uso: npm run db:seed  (borra todos los datos).
import { initDb, sequelize } from '../server/db.js';
import { DEFAULT_PASSWORD, DEFAULT_USERNAME, seedContent } from '../server/services/seed.js';

async function main() {
  await initDb({ reset: true });
  await seedContent();
  await sequelize.close();
  console.log(`Database seeded. User: ${DEFAULT_USERNAME} / ${DEFAULT_PASSWORD}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
