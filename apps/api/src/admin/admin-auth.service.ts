import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { verifyPassword } from './password.js';

const SESSION_HOURS = 12;

/**
 * One admin, one password. The password hash (ADMIN_PASSWORD_HASH) and the
 * key that signs sessions (ADMIN_SESSION_SECRET) come from the environment;
 * `pnpm --filter api admin:password` writes both into apps/api/.env.
 *
 * A session is a signed token: base64url(JSON) + "." + HMAC. It carries a
 * fingerprint of the password hash, so changing the password signs everyone out.
 */
@Injectable()
export class AdminAuthService {
  private readonly hash?: string;
  private readonly secret?: string;

  constructor(config: ConfigService) {
    this.hash = config.get<string>('ADMIN_PASSWORD_HASH')?.trim() || undefined;
    this.secret = config.get<string>('ADMIN_SESSION_SECRET')?.trim() || undefined;
  }

  get configured(): boolean {
    return Boolean(this.hash?.startsWith('scrypt:') && this.secret && this.secret.length >= 32);
  }

  async checkPassword(password: string): Promise<boolean> {
    if (!this.configured) return false;
    return verifyPassword(password, this.hash!);
  }

  issue(now = Date.now()): { token: string; expiresAt: string } {
    const exp = now + SESSION_HOURS * 3_600_000;
    const payload = Buffer.from(JSON.stringify({ exp, k: this.fingerprint() })).toString('base64url');
    return { token: `${payload}.${this.sign(payload)}`, expiresAt: new Date(exp).toISOString() };
  }

  verify(token: string | undefined, now = Date.now()): boolean {
    if (!this.configured || !token) return false;
    const [payload, sig] = token.split('.');
    if (!payload || !sig) return false;
    const expected = Buffer.from(this.sign(payload));
    const given = Buffer.from(sig);
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return false;
    try {
      const { exp, k } = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { exp: number; k: string };
      return typeof exp === 'number' && exp > now && k === this.fingerprint();
    } catch {
      return false;
    }
  }

  private sign(payload: string) {
    return createHmac('sha256', this.secret!).update(payload).digest('base64url');
  }

  private fingerprint() {
    return createHash('sha256').update(this.hash!).digest('base64url').slice(0, 16);
  }
}
