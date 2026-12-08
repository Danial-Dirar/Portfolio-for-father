import { cacheLife, cacheTag } from 'next/cache';
import { bundledContent, type Career, type PagePhoto, type PagePhotoSlot, type PhotoStory, type Publication, type SiteContent } from '@iqh/content';

/**
 * Content comes from the NestJS API, which serves what the admin last saved.
 * If the API cannot be reached (local dev without the API, or a build machine
 * with no network) the content package is read directly, so the page always
 * renders. Every read is tagged, so a save in the admin refreshes them all.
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
  return fromApi('/profile', (c) => ({
    profile: c.profile,
    ledger: c.ledger,
    rechargeSteps: c.rechargeSteps,
    citationsByYear: c.citationsByYear,
    portraits: c.portraits,
  }));
}

export async function getPublications() {
  'use cache';
  cacheLife('hours');
  cacheTag(CONTENT_TAG);
  return fromApi<{ count: number; items: Publication[] }>('/publications', (c) => {
    const order = { journal: 0, chapter: 1, conference: 2, report: 3, poster: 4 } as const;
    const items = c.publications.sort(
      (a, b) => b.year - a.year || order[a.kind] - order[b.kind] || a.id.localeCompare(b.id, 'en', { numeric: true }),
    );
    return { count: items.length, items };
  });
}

export async function getCareer() {
  'use cache';
  cacheLife('hours');
  cacheTag(CONTENT_TAG);
  return fromApi<Career>('/career', (c) => c.career);
}

export async function getGallery() {
  'use cache';
  cacheLife('hours');
  cacheTag(CONTENT_TAG);
  return fromApi<{ stories: PhotoStory[]; pagePhotos: Record<PagePhotoSlot, PagePhoto> }>('/gallery', (c) => ({
    stories: c.stories,
    pagePhotos: c.pagePhotos,
  }));
}
