import type { NestExpressApplication } from '@nestjs/platform-express';
import { UPLOAD_PREFIX, uploadDir } from './admin/photos.service.js';

/**
 * Express `trust proxy` value from TRUST_PROXY. Defaults to `loopback`: the
 * Next.js server on the same machine forwards each visitor's address in
 * X-Forwarded-For, so `req.ip` (and the rate limiter) sees the visitor rather
 * than the Next server. Requests from anywhere else cannot spoof it.
 * Accepts a hop count ("1"), "true"/"false", or addresses/subnets ("10.0.0.0/8").
 */
export function trustProxy(
  value = process.env.TRUST_PROXY ?? 'loopback',
): boolean | number | string {
  const v = value.trim();
  if (v === 'true') return true;
  if (v === 'false' || v === '') return false;
  if (/^\d+$/.test(v)) return Number(v);
  return v;
}

/** Settings shared by the real server and the e2e tests. */
export function configureApp(app: NestExpressApplication) {
  app.set('trust proxy', trustProxy());
  app.setGlobalPrefix('api');
  // Admin saves send whole sections (all publications, say), above the 100 kB default.
  app.useBodyParser('json', { limit: '2mb' });
  // Uploaded photos. Names carry a hash of the content, so they never change.
  app.useStaticAssets(uploadDir(), {
    prefix: UPLOAD_PREFIX,
    immutable: true,
    maxAge: '365d',
    index: false,
    dotfiles: 'deny',
    fallthrough: false,
  });
  return app;
}
