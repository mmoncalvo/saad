import request from 'supertest';
import { createApp } from '../server/app.js';
import { initDb } from '../server/db.js';
import { seedContent } from '../server/services/seed.js';

export const app = createApp();
export const auth = (t: string) => ({ Authorization: `Bearer ${t}` });
export { request };

/** Base vacía con el contenido inicial y admin/admin. */
export async function resetDb() {
  await initDb({ reset: true });
  await seedContent();
}

export async function login(username = 'admin', password = 'admin') {
  const res = await request(app).post('/api/auth/login').send({ username, password });
  if (res.status !== 200) throw new Error(JSON.stringify(res.body));
  return res.body.data.token as string;
}
