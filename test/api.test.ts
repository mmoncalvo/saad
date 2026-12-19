import { beforeEach, describe, expect, it } from 'vitest';
import { app, auth, login, request, resetDb } from './helpers.js';

beforeEach(resetDb);

describe('public content', () => {
  it('returns the whole site with the initial content from the document', async () => {
    const res = await request(app).get('/api/content');
    expect(res.status).toBe(200);
    const content = res.body.data;
    expect(content.site).toMatchObject({ shortName: 'SAAD', tagline: 'Desde 1987' });
    expect(content.events).toHaveLength(2);
    expect(content.about.periods.map((p: { period: string }) => p.period)).toEqual(['1987–2001', '2001–2011', '2012–2017', '2018–2019', '2020–2023', '2026']);
    const years = [...new Set(content.about.history.map((h: { year: string }) => h.year))];
    expect(years).toEqual(['2012', '2013', '2014', '2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026']);
    expect([...new Set(content.authorities.map((a: { group: string }) => a.group))]).toEqual(['Consejo Directivo', 'Presidencia de honor', 'Miembros']);
    expect(content.authorities[0]).toMatchObject({ role: 'Presidente', name: 'Prof. Neville Charbonnier' });
    expect(content.projects.map((p: { slug: string }) => p.slug)).toEqual([
      'paseo-solar-del-uruguay',
      'laboratorio-y-observatorio-liceo-taruselli',
      'nomenclatura-sudamericana-de-lunas-llenas',
    ]);
    expect(content.links.map((l: { group: string }) => l.group)).toEqual(['Proyectos asociados', 'Entidades relacionadas']);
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

  it('counts sign-in attempts on arrival, so simultaneous guesses cannot slip through', async () => {
    const guesses = await Promise.all(
      Array.from({ length: 12 }, (_, i) => request(app).post('/api/auth/login').send({ username: 'nadie', password: `clave-${i}` })),
    );
    const statuses = guesses.map((r) => r.status);
    // Límite de prueba por usuario y por IP: 5 (server/config.ts).
    expect(statuses.filter((s) => s === 401)).toHaveLength(5);
    expect(statuses.filter((s) => s === 429)).toHaveLength(7);
  });

  it('renews the session on /me and ends it on the server when signing out', async () => {
    const token = await login();
    const me = await request(app).get('/api/auth/me').set(auth(token));
    expect(me.status).toBe(200);
    expect(typeof me.body.data.token).toBe('string');
    expect(me.headers['cache-control']).toBe('no-store');

    expect((await request(app).post('/api/auth/logout').set(auth(token))).status).toBe(200);
    expect((await request(app).get('/api/auth/me').set(auth(token))).status).toBe(401);
    expect((await request(app).get('/api/auth/me').set(auth(me.body.data.token))).status).toBe(401);
  });

  it('answers 413 to a body that is too large', async () => {
    const res = await request(app).post('/api/auth/login').send({ username: 'admin', password: 'x'.repeat(200_000) });
    expect(res.status).toBe(413);
    expect(res.body.success).toBe(false);
  });

  it('warns about the default password and asks for it to change your own', async () => {
    const token = await login();
    const overview = await request(app).get('/api/admin/overview').set(auth(token));
    expect(overview.body.data.defaultPassword).toBe(true);
    expect(overview.body.data.sections.find((s: { kind: string }) => s.kind === 'events')).toEqual({ kind: 'events', total: 2, pending: 2 });

    const me = (await request(app).get('/api/auth/me').set(auth(token))).body.data.user;
    const edit = (body: object) => request(app).put(`/api/admin/users/${me.id}`).set(auth(token)).send({ username: 'admin', ...body });

    const missing = await edit({ password: 'nueva-clave', confirmPassword: 'nueva-clave' });
    expect(missing.status).toBe(400);
    expect(missing.body.fields).toEqual({ currentPassword: 'Obligatoria para cambiar tu contraseña' });
    const wrong = await edit({ currentPassword: 'x', password: 'nueva-clave', confirmPassword: 'nueva-clave' });
    expect(wrong.body.fields).toEqual({ currentPassword: 'Incorrecta' });
    const mismatch = await edit({ currentPassword: 'admin', password: 'nueva-clave', confirmPassword: 'otra-clave' });
    expect(mismatch.body.fields).toEqual({ confirmPassword: 'No coincide con la contraseña' });

    // Cambiar la propia contraseña cierra las demás sesiones; la de quien edita sigue con el token nuevo.
    const changed = await edit({ currentPassword: 'admin', password: 'nueva-clave', confirmPassword: 'nueva-clave' });
    expect(changed.status).toBe(200);
    expect(changed.body.data).toMatchObject({ passwordChanged: true, user: { username: 'admin' } });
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

  it('accepts only years in periods and history', async () => {
    const token = await login();
    const post = (kind: string, body: object) => request(app).post(`/api/admin/entities/${kind}`).set(auth(token)).send(body);
    expect((await post('periods', { period: '2024–2026' })).status).toBe(201);
    expect((await post('periods', { period: '2027' })).status).toBe(201);
    expect((await post('periods', { period: 'los noventa' })).body.fields).toEqual({ period: 'Elegí el año de inicio' });
    expect((await post('periods', { period: '2020–2010' })).body.fields).toEqual({ period: 'El año final tiene que ser posterior al inicial' });
    expect((await post('history', { year: '2027' })).status).toBe(201);
    expect((await post('history', { year: 'ayer' })).body.fields).toEqual({ year: 'Elegí un año' });
  });

  it('adds, moves, edits and deletes items of a sorted list', async () => {
    const token = await login();
    const list = async () => (await request(app).get('/api/admin/entities/projects').set(auth(token))).body.data as { title: string; slug: string }[];
    const titles = async () => (await list()).map((p) => p.title);
    const initial = await titles();

    const created = await request(app).post('/api/admin/entities/projects').set(auth(token)).send({ title: 'Telescopio' });
    expect(created.status).toBe(201);
    const id = created.body.data.id;
    expect(await titles()).toEqual([...initial, 'Telescopio']);

    await request(app).post(`/api/admin/entities/projects/${id}/move`).set(auth(token)).send({ direction: 'up' });
    expect((await titles()).at(-2)).toBe('Telescopio');

    const edited = await request(app).put(`/api/admin/entities/projects/${id}`).set(auth(token)).send({ title: 'Telescopio nuevo', pending: true });
    expect(edited.status).toBe(200);
    expect((await titles()).at(-2)).toBe('Telescopio nuevo');

    await request(app).delete(`/api/admin/entities/projects/${id}`).set(auth(token));
    expect(await titles()).toEqual(initial);
  });

  it('builds a unique page address for each project', async () => {
    const token = await login();
    const create = (body: object) => request(app).post('/api/admin/entities/projects').set(auth(token)).send(body);
    await create({ title: 'Cielo Oscuro Ñandú' });
    await create({ title: 'Cielo oscuro ñandú' });
    const slugs = (await request(app).get('/api/content')).body.data.projects.map((p: { slug: string }) => p.slug);
    expect(slugs.slice(-2)).toEqual(['cielo-oscuro-nandu', 'cielo-oscuro-nandu-2']);

    const bad = await create({ title: 'Otro', slug: 'con espacios' });
    expect(bad.status).toBe(400);
    expect(bad.body.fields.slug).toBe('Solo minúsculas sin tildes, números y guiones');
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
    const create = (body: object) => request(app).post('/api/admin/users').set(auth(token)).send({ currentPassword: 'admin', ...body });
    // Agregar un usuario pide la contraseña de quien lo agrega.
    const unconfirmed = await create({ username: 'marta', password: 'clave-segura', confirmPassword: 'clave-segura', currentPassword: '' });
    expect(unconfirmed.body.fields).toEqual({ currentPassword: 'Ingresá tu contraseña para confirmar' });
    const wrong = await create({ username: 'marta', password: 'clave-segura', confirmPassword: 'clave-segura', currentPassword: 'mal' });
    expect(wrong.body.fields).toEqual({ currentPassword: 'Incorrecta' });
    const tooLong = await create({ username: 'marta', password: 'ñ'.repeat(40), confirmPassword: 'ñ'.repeat(40) });
    expect(tooLong.body.fields).toEqual({ password: 'Máximo 72 caracteres (menos con tildes o emojis)' });

    const upper = await create({ username: 'Marta', password: 'clave-segura', confirmPassword: 'clave-segura' });
    expect(upper.status).toBe(400);
    expect(upper.body.fields).toEqual({ username: 'Solo minúsculas, números, punto o guiones' });
    const created = await create({ username: ' marta ', password: 'clave-segura', confirmPassword: 'clave-segura' });
    expect(created.status).toBe(201);
    expect(created.body.data.username).toBe('marta');
    expect((await create({ username: 'marta', password: 'clave-segura', confirmPassword: 'clave-segura' })).status).toBe(409);
    expect((await create({ username: 'pedro', password: 'clave-segura', confirmPassword: 'otra' })).body.fields).toEqual({
      confirmPassword: 'No coincide con la contraseña',
    });

    const me = (await request(app).get('/api/auth/me').set(auth(token))).body.data.user;
    expect((await request(app).delete(`/api/admin/users/${me.id}`).set(auth(token))).status).toBe(400);

    const martaToken = await login('marta', 'clave-segura');
    expect((await request(app).delete(`/api/admin/users/${created.body.data.id}`).set(auth(token))).status).toBe(200);
    expect((await request(app).get('/api/auth/me').set(auth(martaToken))).status).toBe(401);
  });

  it('edits other users: rename, and a new password closes their sessions', async () => {
    const token = await login();
    const created = await request(app)
      .post('/api/admin/users')
      .set(auth(token))
      .send({ username: 'marta', password: 'clave-segura', confirmPassword: 'clave-segura', currentPassword: 'admin' });
    const id = created.body.data.id;
    const edit = (body: object) => request(app).put(`/api/admin/users/${id}`).set(auth(token)).send(body);
    const martaToken = await login('marta', 'clave-segura');

    expect((await edit({ username: 'admin' })).status).toBe(409);
    const renamed = await edit({ username: 'marta.p' });
    expect(renamed.body.data).toEqual({ user: expect.objectContaining({ username: 'marta.p' }), passwordChanged: false });
    expect((await request(app).get('/api/auth/me').set(auth(martaToken))).status).toBe(200);

    // Cambiarle la contraseña a otro pide la de quien edita; sus sesiones se cierran y no se devuelve token.
    const unconfirmed = await edit({ username: 'marta.p', password: 'clave-nueva', confirmPassword: 'clave-nueva' });
    expect(unconfirmed.body.fields).toEqual({ currentPassword: 'Ingresá tu contraseña para confirmar' });
    expect((await request(app).get('/api/auth/me').set(auth(martaToken))).status).toBe(200);
    const reset = await edit({ username: 'marta.p', password: 'clave-nueva', confirmPassword: 'clave-nueva', currentPassword: 'admin' });
    expect(reset.body.data.passwordChanged).toBe(true);
    expect(reset.body.data.token).toBeUndefined();
    expect((await request(app).get('/api/auth/me').set(auth(martaToken))).status).toBe(401);
    expect(await login('marta.p', 'clave-nueva')).toBeTruthy();
  });
});
