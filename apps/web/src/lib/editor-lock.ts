import { REPO } from '@/lib/github';

/*
  The editor password. The site's GitHub key is kept on the public site in
  locked form: AES-GCM with a key made from the password by PBKDF2-SHA256
  (600,000 rounds). Signing in on a new device then needs only the password.
  The locked file is useless without the password, and the password itself is
  never stored or sent anywhere; it only unlocks the key in this browser.
*/

/** Where the locked key is kept in the repository, and where the site serves it. */
export const LOCK_FILE = 'apps/web/public/editor-key.json';
const LOCK_URL = '/editor-key.json';
const ROUNDS = 600_000;
export const MIN_PASSWORD = 12;

export interface Lock {
  version: 1;
  rounds: number;
  salt: string;
  iv: string;
  data: string;
}

export class LockError extends Error {}

const text = new TextEncoder();
const toB64 = (bytes: Uint8Array) => btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''));
const fromB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
// Ties the locked key to this site, so the file is no use on another one.
const site = () => text.encode(`${REPO.owner}/${REPO.name}`);

async function keyFrom(password: string, salt: Uint8Array<ArrayBuffer>, rounds: number) {
  const base = await crypto.subtle.importKey('raw', text.encode(password.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: rounds }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

/** Locks the GitHub key with the password. */
export async function lockKey(githubKey: string, password: string): Promise<Lock> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: site() }, await keyFrom(password, salt, ROUNDS), text.encode(githubKey));
  return { version: 1, rounds: ROUNDS, salt: toB64(salt), iv: toB64(iv), data: toB64(new Uint8Array(data)) };
}

/** Unlocks the GitHub key; throws a LockError if the password is wrong. */
export async function unlockKey(lock: Lock, password: string): Promise<string> {
  try {
    const key = await keyFrom(password, fromB64(lock.salt), lock.rounds);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(lock.iv), additionalData: site() }, key, fromB64(lock.data));
    return new TextDecoder().decode(plain);
  } catch {
    throw new LockError('That password is not right. Check it (capital letters count) and try again.');
  }
}

const isLock = (v: unknown): v is Lock => {
  const l = v as Partial<Lock> | null;
  return !!l && l.version === 1 && typeof l.rounds === 'number' && l.rounds >= 100_000 && [l.salt, l.iv, l.data].every((s) => typeof s === 'string');
};

/** The locked key as the public site serves it, or null if no password has been set. */
export async function fetchLock(): Promise<Lock | null> {
  let res: Response;
  try {
    res = await fetch(LOCK_URL, { cache: 'no-store' });
  } catch {
    throw new LockError('The site could not be reached. Check the internet connection and try again.');
  }
  if (res.status === 404) return null;
  const body: unknown = res.ok ? await res.json().catch(() => null) : null;
  if (!isLock(body)) throw new LockError('The password could not be checked. Sign in with the GitHub key instead, then set the password again.');
  return body;
}
