'use server';

import { cookies } from 'next/headers';
import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import type { SiteContent } from '@iqh/content';
import { CONTENT_TAG } from '@/lib/data';
import { API_URL, SESSION_COOKIE, adminFetch, toSaveResult, visitorIp, type SaveResult } from '@/lib/admin';

export type LoginState = { error?: string };

/** Only same-site admin paths are allowed as the place to return to. */
const safeNext = (value: FormDataEntryValue | null) => {
  const next = typeof value === 'string' ? value : '';
  return /^\/admin(\/[\w\-/]*)?$/.test(next) ? next : '/admin';
};

export async function signIn(_prev: LoginState, form: FormData): Promise<LoginState> {
  const password = String(form.get('password') ?? '');
  if (!password) return { error: 'Enter the password.' };

  let res: Response;
  try {
    const ip = await visitorIp();
    res = await fetch(`${API_URL}/admin/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(ip ? { 'x-forwarded-for': ip } : {}) },
      body: JSON.stringify({ password }),
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    return { error: 'The server did not answer. Try again in a moment.' };
  }
  if (res.status === 429) return { error: 'Too many tries. Wait a minute, then try again.' };
  if (res.status === 401) return { error: 'That password is not right. Check Caps Lock and try again.' };
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { message?: string };
    return { error: body.message ?? `Sign-in failed (server answered ${res.status}).` };
  }

  const { token, expiresAt } = (await res.json()) as { token: string; expiresAt: string };
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/admin',
    expires: new Date(expiresAt),
  });
  redirect(safeNext(form.get('next')));
}

export async function signOut() {
  (await cookies()).delete({ name: SESSION_COOKIE, path: '/admin' });
  redirect('/admin/login?signedOut=1');
}

/** Saves some sections of the content. The API checks the session, the version and every field. */
export async function saveContent(baseVersion: number, changes: Partial<SiteContent>): Promise<SaveResult> {
  try {
    const res = await adminFetch('/content', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ baseVersion, changes }),
    });
    const result = await toSaveResult(res);
    if (result.ok) updateTag(CONTENT_TAG);
    return result;
  } catch {
    return { ok: false, reason: 'failed', message: 'The server did not answer, so nothing was saved. Try again.' };
  }
}

/** Uploads one photo and puts it in a photo group, a portrait, or a spot on the home page. */
export async function uploadPhoto(form: FormData): Promise<SaveResult> {
  const file = form.get('file');
  if (!(file instanceof File) || file.size === 0) return { ok: false, reason: 'invalid', message: 'Choose a photo first.' };
  const body = new FormData();
  for (const key of ['baseVersion', 'target', 'alt', 'caption', 'place']) body.set(key, String(form.get(key) ?? ''));
  body.set('file', file, file.name);
  try {
    const result = await toSaveResult(await adminFetch('/photos', { method: 'POST', body, signal: AbortSignal.timeout(120_000) }));
    if (result.ok) updateTag(CONTENT_TAG);
    return result;
  } catch {
    return { ok: false, reason: 'failed', message: 'The upload did not finish. Check the connection and try again.' };
  }
}
