import { beforeEach, describe, expect, it } from 'vitest';
import { app, auth, login, request, resetDb } from './helpers.js';

beforeEach(resetDb);

describe('public content', () => {
  it('returns the whole site with the initial placeholders', async () => {
    const res = await request(app).get('/api/content');
    expect(res.status).toBe(200);
    const content = res.body.data;
    expect(content.site.shortName).toBe('SAAD');
    expect(content.events).toHaveLength(2);
    expect(content.authorities.map((a: { role: string }) => a.role)).toEqual(['Presidencia', 'Secretaría', 'Tesorería']);
    expect(content.contact.pending).toBe(true);
  });
});

describe('auth', () => {
  it('rejects a wrong password with a Spanish message', async () => {
    const res = await request(app).post('/api/auth/login').send({ username: 'admin', password: 'mal' });
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Usuario o contraseña incorrectos.');
  });

  it('protects the panel API', async () => {
    expect((await request(app).get('/api/admin/overview')).status).toBe(401);
  });

  it('warns about the default password and closes other sessions when it changes', async () => {
    const token = await login();
    const overview = await request(app).get('/api/admin/overview').set(auth(token));
    expect(overview.body.data.defaultPassword).toBe(true);
    expect(overview.body.data.sections.find((s: { kind: string }) => s.kind === 'events')).toEqual({ kind: 'events', total: 2, pending: 2 });

    const wrong = await request(app).put('/api/auth/me/password').set(auth(token)).send({ currentPassword: 'x', newPassword: 'nueva-clave', confirmPassword: 'nueva-clave' });
    expect(wrong.status).toBe(400);
    expect(wrong.body.fields).toEqual({ currentPassword: 'Incorrecta' });

    const changed = await request(app).put('/api/auth/me/password').set(auth(token)).send({ currentPassword: 'admin', newPassword: 'nueva-clave', confirmPassword: 'nueva-clave' });
    expect(changed.status).toBe(200);
    expect((await request(app).get('/api/auth/me').set(auth(token))).status).toBe(401);
    const fresh = await request(app).get('/api/admin/overview').set(auth(changed.body.data.token));
    expect(fresh.body.data.defaultPassword).toBe(false);
  });
});

describe('panel', () => {
  it('validates fields and saves the settings', async () => {
    const token = await login();
    const bad = await request(app).put('/api/admin/settings').set(auth(token)).send({ name: '', shortName: 'SAAD' });
    expect(bad.status).toBe(400);
    expect(bad.body.fields.name).toBe('Obligatorio');

    const good = await request(app).put('/api/admin/contact').set(auth(token)).send({ contactEmail: 'saad@example.com', contactPhone: '', contactAddress: '' });
    expect(good.status).toBe(200);
    const content = (await request(app).get('/api/content')).body.data;
    expect(content.contact).toMatchObject({ email: 'saad@example.com', pending: false });
  });

  it('orders events by date with the ones to be confirmed last', async () => {
    const token = await login();
    await request(app).post('/api/admin/entities/events').set(auth(token)).send({ title: 'Marzo', date: '2027-03-10' });
    await request(app).post('/api/admin/entities/events').set(auth(token)).send({ title: 'Enero', date: '2027-01-05', pending: false });
    const events = (await request(app).get('/api/content')).body.data.events;
    expect(events.map((e: { title: string }) => e.title).slice(0, 2)).toEqual(['Enero', 'Marzo']);
    expect(events.at(-1).date).toBeNull();
  });

  it('adds, moves, edits and deletes items of a sorted list', async () => {
    const token = await login();
    const created = await request(app).post('/api/admin/entities/projects').set(auth(token)).send({ title: 'Telescopio', status: 'En curso' });
    expect(created.status).toBe(201);
    const id = created.body.data.id;

    const titles = async () => (await request(app).get('/api/admin/entities/projects').set(auth(token))).body.data.map((p: { title: string }) => p.title);
    expect(await titles()).toEqual(['Proyecto a completar', 'Telescopio']);

    await request(app).post(`/api/admin/entities/projects/${id}/move`).set(auth(token)).send({ direction: 'up' });
    expect(await titles()).toEqual(['Telescopio', 'Proyecto a completar']);

    const edited = await request(app).put(`/api/admin/entities/projects/${id}`).set(auth(token)).send({ title: 'Telescopio nuevo', pending: true });
    expect(edited.status).toBe(200);
    expect(await titles()).toEqual(['Telescopio nuevo', 'Proyecto a completar']);

    await request(app).delete(`/api/admin/entities/projects/${id}`).set(auth(token));
    expect(await titles()).toEqual(['Proyecto a completar']);
  });

  it('rejects unknown lists and invalid links', async () => {
    const token = await login();
    expect((await request(app).get('/api/admin/entities/otra').set(auth(token))).status).toBe(404);
    const bad = await request(app).post('/api/admin/entities/socials').set(auth(token)).send({ label: 'Instagram', url: 'javascript:alert(1)' });
    expect(bad.status).toBe(400);
    expect(bad.body.fields.url).toBe('Debe ser un enlace http(s) válido');
  });

  it('manages users but never removes your own', async () => {
    const token = await login();
    const created = await request(app).post('/api/admin/users').set(auth(token)).send({ username: 'Marta', password: 'clave-segura' });
    expect(created.status).toBe(201);
    expect(created.body.data.username).toBe('marta');
    const duplicate = await request(app).post('/api/admin/users').set(auth(token)).send({ username: 'marta', password: 'clave-segura' });
    expect(duplicate.status).toBe(409);

    const me = (await request(app).get('/api/auth/me').set(auth(token))).body.data.user;
    expect((await request(app).delete(`/api/admin/users/${me.id}`).set(auth(token))).status).toBe(400);

    const martaToken = await login('marta', 'clave-segura');
    expect((await request(app).delete(`/api/admin/users/${created.body.data.id}`).set(auth(token))).status).toBe(200);
    expect((await request(app).get('/api/auth/me').set(auth(martaToken))).status).toBe(401);
  });
});
