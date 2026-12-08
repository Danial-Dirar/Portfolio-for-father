import { cacheLife, cacheTag } from 'next/cache';
import { bundledContent, type Career, type Publication, type SiteContent } from '@iqh/content';
import type { Cv } from '@/lib/cv';
import { careerView, cvFrom, galleryView, profileView, publicationsView, type ProfileView } from '@/lib/content-views';

/**
 * Content comes from the NestJS API, which serves what the admin last saved.
 * If the API cannot be reached (local dev without the API, or a build machine
 * with no network) the content package is read directly, so the page always
 * renders. Every read is tagged, so a save in the admin refreshes them all.
 *
 * The GitHub Pages build swaps this file for data-static.ts (next.config.ts).
 */
const API_URL = process.env.API_URL ?? 'http://localhost:4000/api';

/** The cache tag on all site content; the admin's save actions expire it. */
export const CONTENT_TAG = 'content';

async function fromApi<T>(path: string, fallback: (local: SiteContent) => T): Promise<T> {
  try {
    const res = await fetch(`${API_URL}${path}`, { signal: AbortSignal.timeout(2500) });
    if (!res.ok) throw new Error(`${path} answered ${res.status}`);
    return (await res.json()) as T;
  } catch (error) {
    console.warn(`[data] Using bundled content for ${path}: ${(error as Error).message}`);
    return fallback(bundledContent());
  }
}

export async function getProfile() {
  'use cache';
  cacheLife('hours');
  cacheTag(CONTENT_TAG);
  return fromApi<ProfileView>('/profile', profileView);
}

export async function getPublications() {
  'use cache';
  cacheLife('hours');
  cacheTag(CONTENT_TAG);
  return fromApi<{ count: number; items: Publication[] }>('/publications', publicationsView);
}

export async function getCareer() {
  'use cache';
  cacheLife('hours');
  cacheTag(CONTENT_TAG);
  return fromApi<Career>('/career', careerView);
}

export async function getGallery() {
  'use cache';
  cacheLife('hours');
  cacheTag(CONTENT_TAG);
  return fromApi<ReturnType<typeof galleryView>>('/gallery', galleryView);
}

/** The CV, built from the same content as the site. */
export async function getCv(): Promise<Cv> {
  const [profile, career, pubs] = await Promise.all([getProfile(), getCareer(), getPublications()]);
  return cvFrom(profile, career, pubs);
}
