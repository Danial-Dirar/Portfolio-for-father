import { Test, TestingModule } from '@nestjs/testing';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/setup.js';

describe('Portfolio API (e2e)', () => {
  let app: NestExpressApplication;
  let dir: string;

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'iqh-'));
    process.env.CONTACT_STORE = join(dir, 'messages.jsonl');
    process.env.CONTENT_FILE = join(dir, 'content.json');
    process.env.UPLOAD_DIR = join(dir, 'uploads');
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = configureApp(moduleFixture.createNestApplication<NestExpressApplication>());
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    await rm(dir, { recursive: true, force: true });
    delete process.env.CONTACT_STORE;
    delete process.env.CONTENT_FILE;
    delete process.env.UPLOAD_DIR;
  });

  it('returns the profile with Scholar metrics', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/profile')
      .expect(200);
    expect(res.body.profile.name).toBe('Md. Iquebal Hossain');
    expect(res.body.profile.metrics.hIndex).toBe(12);
  });

  it('lists every publication newest first', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/publications')
      .expect(200);
    expect(res.body.count).toBe(46);
    const years = res.body.items.map((p: { year: number }) => p.year);
    expect([...years].sort((a, b) => b - a)).toEqual(years);
  });

  it('filters by kind and search terms together', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/publications')
      .query({ kind: 'journal', q: 'aquifer barind' })
      .expect(200);
    expect(res.body.count).toBeGreaterThan(0);
    for (const p of res.body.items) {
      expect(p.kind).toBe('journal');
      expect(
        `${p.title} ${p.venue} ${p.topics.join(' ')}`.toLowerCase(),
      ).toContain('aquifer');
    }
  });

  it('rejects an unknown publication kind', async () => {
    await request(app.getHttpServer())
      .get('/api/publications')
      .query({ kind: 'blog' })
      .expect(400);
  });

  it('answers 404 for a missing publication', async () => {
    await request(app.getHttpServer())
      .get('/api/publications/J999')
      .expect(404);
  });

  it('stores a valid contact message', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/contact')
      .send({
        name: 'A. Researcher',
        email: 'a@example.org',
        subject: 'research',
        message: 'I would like to discuss recharge pilots in the Barind.',
      })
      .expect(201);
    expect(res.body.ok).toBe(true);
    const stored = await readFile(process.env.CONTACT_STORE!, 'utf8');
    expect(stored).toContain('recharge pilots');
  });

  it('rejects an invalid contact message with readable errors', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/contact')
      .send({
        name: 'A',
        email: 'not-an-email',
        subject: 'research',
        message: 'short',
      })
      .expect(400);
    expect(JSON.stringify(res.body)).toMatch(/email/i);
  });

  it('rejects messages that fill the honeypot', async () => {
    await request(app.getHttpServer())
      .post('/api/contact')
      .send({
        name: 'Bot',
        email: 'b@example.org',
        subject: 'other',
        message: 'Buy now buy now buy now buy now',
        website: 'spam.example',
      })
      .expect(400);
  });
  it('rate-limits contact messages per visitor, not per proxy', async () => {
    const send = (ip: string) =>
      request(app.getHttpServer())
        .post('/api/contact')
        .set('x-forwarded-for', ip)
        .send({
          name: 'A. Researcher',
          email: 'a@example.org',
          subject: 'research',
          message: 'I would like to discuss recharge pilots in the Barind.',
        });
    for (let i = 0; i < 5; i++) await send('203.0.113.7').expect(201);
    await send('203.0.113.7').expect(429);
    // A second visitor behind the same Next server still gets through
    await send('198.51.100.4').expect(201);
    const stored = await readFile(process.env.CONTACT_STORE!, 'utf8');
    expect(stored).toContain('198.51.100.4');
  });
});
