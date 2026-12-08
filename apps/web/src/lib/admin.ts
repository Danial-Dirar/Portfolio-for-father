import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import type { SiteContent } from '@iqh/content';
import { clientIpFromChain } from '@/lib/client-ip';

/*
  Server-side helpers for the admin. The session token from the API lives in
  an httpOnly cookie scoped to /admin; every admin call sends it to the API,
  which is the real gatekeeper.
*/

export const API_URL = process.env.API_URL ?? 'http://localhost:4000/api';
export const SESSION_COOKIE = 'iqh_admin';

export interface StoredContent {
  version: number;
  updatedAt: string;
  content: SiteContent;
}

export interface ContentIssue {
  path: (string | number)[];
  message: string;
}

/** What a save returns to the editor. */
export type SaveResult =
  | { ok: true; version: number; updatedAt: string }
  | { ok: false; reason: 'signed-out' | 'conflict' | 'invalid' | 'failed'; message: string; issues?: ContentIssue[] };

export async function sessionToken() {
  return (await cookies()).get(SESSION_COOKIE)?.value;
}

/** The visitor's address, so the API limits password attempts per person, not per server. */
export async function visitorIp() {
  return clientIpFromChain((await headers()).get('x-forwarded-for'), Number(process.env.TRUSTED_PROXY_HOPS ?? 0));
}

/** Calls an admin route on the API with the session; undefined token means not signed in. */
export async function adminFetch(path: string, init: RequestInit = {}) {
  const token = await sessionToken();
  if (!token) return new Response(null, { status: 401 });
  return fetch(`${API_URL}/admin${path}`, {
    ...init,
    headers: { ...init.headers, authorization: `Bearer ${token}` },
    cache: 'no-store',
    signal: init.signal ?? AbortSignal.timeout(30_000),
  });
}

/** The whole editable document, for admin pages. Sends the visitor to sign in if the session is gone. */
export async function loadContent(from: string): Promise<StoredContent> {
  const res = await adminFetch('/content');
  if (res.status === 401) redirect(`/admin/login?next=${encodeURIComponent(from)}&expired=1`);
  if (!res.ok) throw new Error(`The content could not be loaded (API answered ${res.status}).`);
  return (await res.json()) as StoredContent;
}

/** Turns an API answer into a SaveResult the editor can show. */
export async function toSaveResult(res: Response): Promise<SaveResult> {
  if (res.ok) {
    const body = (await res.json()) as { version: number; updatedAt?: string };
    return { ok: true, version: body.version, updatedAt: body.updatedAt ?? new Date().toISOString() };
  }
  const body = (await res.json().catch(() => ({}))) as { message?: string | string[]; issues?: ContentIssue[] };
  const message = Array.isArray(body.message) ? body.message.join(' ') : body.message;
  if (res.status === 401)
    return { ok: false, reason: 'signed-out', message: 'Your session has ended. Open the sign-in page in a new tab, sign in, then save again here.' };
  if (res.status === 409) return { ok: false, reason: 'conflict', message: message ?? 'The content changed elsewhere. Reload the page.' };
  if (res.status === 400) return { ok: false, reason: 'invalid', message: message ?? 'Some fields need fixing.', issues: body.issues };
  if (res.status === 413) return { ok: false, reason: 'failed', message: 'That photo is too large. Use one under 25 MB.' };
  return { ok: false, reason: 'failed', message: message ?? `The save failed (server answered ${res.status}). Try again.` };
}
