// Reinicia la base: borra todas las tablas y carga el contenido inicial con el usuario admin
// (contraseña admin en desarrollo, ADMIN_PASSWORD en producción).
// Uso: npm run db:seed  (borra todos los datos).
import { initDb, sequelize } from '../server/db.js';
import { config } from '../server/config.js';
import { DEFAULT_USERNAME, seedContent } from '../server/services/seed.js';

async function main() {
  await initDb({ reset: true });
  await seedContent();
  await sequelize.close();
  console.log(`Database seeded. User: ${DEFAULT_USERNAME}${config.isProduction ? ' (password from ADMIN_PASSWORD)' : ` / ${config.adminPassword}`}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
