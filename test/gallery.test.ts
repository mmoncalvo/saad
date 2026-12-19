import fs from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { sequelize } from '../server/db.js';
import { Media } from '../server/models/index.js';
import { app, auth, login, request, resetDb } from './helpers.js';

beforeEach(resetDb);

const webp = fs.readFileSync(new URL('../server/seed-media/gallery/2021-bolidos.thumb.webp', import.meta.url));
const webpUrl = `data:image/webp;base64,${webp.toString('base64')}`;

/** Status de la respuesta, o 'closed' si el servidor respondió y cortó sin leer el cuerpo (lo que se busca con uno grande). */
async function statusOf(req: PromiseLike<{ status: number }>) {
  try {
    return (await req).status;
  } catch (err) {
    if (['EPIPE', 'ECONNRESET'].includes((err as NodeJS.ErrnoException).code ?? '')) return 'closed';
    throw err;
  }
}

type Photo = { id: string; imageId: string; date: string | null; caption: string; pending: boolean; width: number; height: number };

async function upload(token: string) {
  const res = await request(app).post('/api/admin/media').set(auth(token)).send({ image: webpUrl, thumb: webpUrl, width: 800, height: 450 });
  expect(res.status).toBe(201);
  return res.body.data.id as string;
}

describe('gallery', () => {
  it('starts with the photos from the chat, newest first and undated last', async () => {
    const photos: Photo[] = (await request(app).get('/api/content')).body.data.gallery;
    expect(photos.map((p) => p.date)).toEqual([
      '2026-08-04',
      '2023-10-27',
      '2023-10-14',
      '2021-10-01',
      '2020-08-20',
      '2019-02-23',
      '2018-01-27',
      null,
    ]);
    expect(photos.filter((p) => p.pending).map((p) => p.date)).toEqual(['2023-10-14', null]);
    expect(photos[0]).toMatchObject({ width: 1200, height: 1600 });
  });

  it('serves each photo and its thumbnail with a long cache', async () => {
    const [photo]: Photo[] = (await request(app).get('/api/content')).body.data.gallery;
    const full = await request(app).get(`/api/media/${photo.imageId}`);
    expect(full.status).toBe(200);
    expect(full.headers['content-type']).toBe('image/webp');
    expect(full.headers['cache-control']).toContain('immutable');
    const thumb = await request(app).get(`/api/media/${photo.imageId}/thumb`);
    expect(thumb.status).toBe(200);
    expect(thumb.body.length).toBeLessThan(full.body.length);
    expect((await request(app).get('/api/media/no-existe')).status).toBe(404);
  });

  it('accepts only real JPEG or WebP uploads, with a session', async () => {
    const body = { image: webpUrl, thumb: webpUrl, width: 800, height: 450 };
    expect((await request(app).post('/api/admin/media').send(body)).status).toBe(401);
    // Sin sesión, un cuerpo grande se rechaza por la sesión, antes de leerlo.
    const big = { ...body, image: `data:image/webp;base64,${'A'.repeat(6 * 1024 * 1024)}` };
    expect([401, 'closed']).toContain(await statusOf(request(app).post('/api/admin/media').send(big)));
    expect([401, 'closed']).toContain(await statusOf(request(app).post('/api/ADMIN/media/').send(big)));
    const token = await login();
    const fake = `data:image/jpeg;base64,${Buffer.from('<svg onload=alert(1)>').toString('base64')}`;
    const rejected = await request(app).post('/api/admin/media').set(auth(token)).send({ ...body, image: fake });
    expect(rejected.status).toBe(400);
    const png = await request(app).post('/api/admin/media').set(auth(token)).send({ ...body, image: 'data:image/png;base64,iVBORw0KGgo=' });
    expect(png.status).toBe(400);
    expect(await upload(token)).toBeTruthy();
    // Con sesión, el límite es 8 MB: un cuerpo de 6 MB se lee y lo frena el tope de la imagen (4 MB decodificada).
    const large = await request(app).post('/api/admin/media').set(auth(token)).send(big);
    expect(large.status).toBe(413);
    expect(large.body.error).toBe('La imagen es demasiado grande.');
    // Más de 8 MB, o más de 100 kB en cualquier otra ruta, no se lee.
    const huge = request(app).post('/api/admin/media').set(auth(token)).send({ ...body, image: `data:image/webp;base64,${'A'.repeat(9 * 1024 * 1024)}` });
    expect([413, 'closed']).toContain(await statusOf(huge));
    const elsewhere = await request(app).put('/api/admin/settings').set(auth(token)).send({ name: 'x'.repeat(200_000), shortName: 'SAAD' });
    expect(elsewhere.status).toBe(413);
  });

  it('adds a photo only with an uploaded image and removes replaced images', async () => {
    const token = await login();
    const missing = await request(app).post('/api/admin/entities/gallery').set(auth(token)).send({ imageId: 'nada', caption: 'Prueba' });
    expect(missing.status).toBe(400);
    expect(missing.body.fields.imageId).toBeTruthy();

    const first = await upload(token);
    const created = await request(app).post('/api/admin/entities/gallery').set(auth(token)).send({ imageId: first, caption: 'Observación', date: '2026-12-01' });
    expect(created.status).toBe(201);
    const photos: Photo[] = (await request(app).get('/api/content')).body.data.gallery;
    expect(photos[0]).toMatchObject({ caption: 'Observación', imageId: first, width: 800, height: 450 });

    // La imagen reemplazada se borra pasada una hora (antes puede ser de un formulario abierto).
    const second = await upload(token);
    await sequelize.query(`UPDATE media SET created_at = :old WHERE id = :id`, { replacements: { old: new Date(Date.now() - 2 * 3600_000), id: first } });
    const updated = await request(app).put(`/api/admin/entities/gallery/${created.body.data.id}`).set(auth(token)).send({ imageId: second, caption: 'Observación' });
    expect(updated.status).toBe(200);
    expect(await Media.count({ where: { id: first } })).toBe(0);
    expect(await Media.count({ where: { id: second } })).toBe(1);
  });
});
