import { Test, TestingModule } from '@nestjs/testing';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/setup.js';

describe('Portfolio API (e2e)', () => {
  let app: NestExpressApplication;
  let dir: string;

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'iqh-'));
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
});
