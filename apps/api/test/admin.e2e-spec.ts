import { Test } from '@nestjs/testing';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import sharp from 'sharp';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/setup.js';
import { hashPassword } from './../src/admin/password.js';

const PASSWORD = 'correct horse battery';

describe('Admin API (e2e)', () => {
  let app: NestExpressApplication;
  let dir: string;
  let hash: string;

  beforeAll(async () => {
    hash = await hashPassword(PASSWORD);
  });

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'iqh-admin-'));
    Object.assign(process.env, {
      CONTENT_FILE: join(dir, 'content.json'),
      UPLOAD_DIR: join(dir, 'uploads'),
      ADMIN_PASSWORD_HASH: hash,
      ADMIN_SESSION_SECRET: 'x'.repeat(40),
    });
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = configureApp(
      moduleRef.createNestApplication<NestExpressApplication>(),
    );
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    await rm(dir, { recursive: true, force: true });
    for (const key of [
      'CONTENT_FILE',
      'UPLOAD_DIR',
      'ADMIN_PASSWORD_HASH',
      'ADMIN_SESSION_SECRET',
    ])
      delete process.env[key];
  });

  const http = () => request(app.getHttpServer());
  const signIn = async () =>
    (
      await http()
        .post('/api/admin/login')
        .send({ password: PASSWORD })
        .expect(200)
    ).body.token as string;
  const photoBuffer = () =>
    sharp({
      create: { width: 3200, height: 1800, channels: 3, background: '#2a7' },
    })
      .withExif({ IFD0: { Artist: 'Someone', Copyright: 'secret-gps-here' } })
      .jpeg()
      .toBuffer();

  it('refuses a wrong password and every admin route without a session', async () => {
    const res = await http()
      .post('/api/admin/login')
      .send({ password: 'nope' })
      .expect(401);
    expect(res.body.message).toMatch(/password/i);
    await http().get('/api/admin/content').expect(401);
    await http()
      .get('/api/admin/content')
      .set('authorization', 'Bearer forged.token')
      .expect(401);
    await http()
      .patch('/api/admin/content')
      .send({ baseVersion: 1, changes: {} })
      .expect(401);
  });

  it('signs in and saves a change that the public API then serves', async () => {
    const token = await signIn();
    const auth = { authorization: `Bearer ${token}` };
    const { body: doc } = await http()
      .get('/api/admin/content')
      .set(auth)
      .expect(200);
    expect(doc.version).toBe(1);

    const profile = {
      ...doc.content.profile,
      headline: 'A new headline written in the admin.',
    };
    const saved = await http()
      .patch('/api/admin/content')
      .set(auth)
      .send({ baseVersion: 1, changes: { profile } })
      .expect(200);
    expect(saved.body.version).toBe(2);

    const pub = await http().get('/api/profile').expect(200);
    expect(pub.body.profile.headline).toBe(
      'A new headline written in the admin.',
    );
    const stored = JSON.parse(
      await readFile(process.env.CONTENT_FILE!, 'utf8'),
    );
    expect(stored.version).toBe(2);
    expect(await readdir(join(dir, 'history'))).toHaveLength(1);
  });

  it('rejects a save from an out-of-date page, and invalid fields with their paths', async () => {
    const auth = { authorization: `Bearer ${await signIn()}` };
    const { body: doc } = await http().get('/api/admin/content').set(auth);

    await http()
      .patch('/api/admin/content')
      .set(auth)
      .send({ baseVersion: 0, changes: { ledger: doc.content.ledger } })
      .expect(409);

    const links = [
      { label: 'Bad', href: 'javascript:alert(1)', kind: 'other' },
    ];
    const res = await http()
      .patch('/api/admin/content')
      .set(auth)
      .send({
        baseVersion: 1,
        changes: { profile: { ...doc.content.profile, links } },
      })
      .expect(400);
    expect(res.body.issues).toContainEqual({
      path: ['profile', 'links', 0, 'href'],
      message: expect.stringMatching(/https/),
    });
    expect((await http().get('/api/profile')).body.profile.links).toHaveLength(
      doc.content.profile.links.length,
    );
  });

  it('uploads a photo without its metadata, serves it, and deletes the file once it is removed', async () => {
    const auth = { authorization: `Bearer ${await signIn()}` };
    const up = await http()
      .post('/api/admin/photos')
      .set(auth)
      .field('baseVersion', '1')
      .field('target', 'story:barind')
      .field('alt', 'A green test card')
      .field('caption', 'Test photo')
      .attach('file', await photoBuffer(), 'IMG_0001.jpg')
      .expect(201);
    expect(up.body.photo.src).toMatch(
      /^\/api\/uploads\/test-photo-[0-9a-f]{10}\.jpg$/,
    );
    expect(up.body.photo.width).toBe(2400);

    const file = await http().get(up.body.photo.src).expect(200);
    expect(file.headers['content-type']).toBe('image/jpeg');
    const meta = await sharp(file.body as Buffer).metadata();
    expect(meta.exif).toBeUndefined();

    const gallery = (await http().get('/api/gallery')).body;
    const barind = gallery.stories.find(
      (s: { id: string }) => s.id === 'barind',
    );
    expect(barind.photos.at(-1).src).toBe(up.body.photo.src);

    barind.photos.pop();
    await http()
      .patch('/api/admin/content')
      .set(auth)
      .send({ baseVersion: 2, changes: { stories: gallery.stories } })
      .expect(200);
    expect(await readdir(join(dir, 'uploads'))).toHaveLength(0);
    await http().get(up.body.photo.src).expect(404);
  });

  it('rejects a file that is not an image and keeps nothing', async () => {
    const auth = { authorization: `Bearer ${await signIn()}` };
    await http()
      .post('/api/admin/photos')
      .set(auth)
      .field('baseVersion', '1')
      .field('target', 'page:hero')
      .field('alt', 'x')
      .field('caption', 'x')
      .attach('file', Buffer.from('not a photo'), 'notes.jpg')
      .expect(400);
    expect(
      (await http().get('/api/admin/content').set(auth)).body.version,
    ).toBe(1);
  });

  it('limits password attempts', async () => {
    for (let i = 0; i < 5; i++)
      await http()
        .post('/api/admin/login')
        .send({ password: 'wrong' })
        .expect(401);
    await http()
      .post('/api/admin/login')
      .send({ password: PASSWORD })
      .expect(429);
  });
});
