import { cacheLife } from 'next/cache';
import * as local from '@iqh/content';
import type { Publication } from '@iqh/content';

/**
 * Content comes from the NestJS API. If the API cannot be reached (local dev
 * without the API, or a build machine with no network) the same typed content
 * package is read directly, so the page always renders.
 */
const API_URL = process.env.API_URL ?? 'http://localhost:4000/api';

async function fromApi<T>(path: string, fallback: () => T): Promise<T> {
  try {
    const res = await fetch(`${API_URL}${path}`, { signal: AbortSignal.timeout(2500) });
    if (!res.ok) throw new Error(`${path} answered ${res.status}`);
    return (await res.json()) as T;
  } catch (error) {
    console.warn(`[data] Using bundled content for ${path}: ${(error as Error).message}`);
    return fallback();
  }
}

export async function getProfile() {
  'use cache';
  cacheLife('hours');
  return fromApi('/profile', () => ({
    profile: local.profile,
    ledger: local.ledger,
    rechargeSteps: local.rechargeSteps,
    citationsByYear: local.citationsByYear,
    portraits: local.portraits,
  }));
}

export async function getPublications() {
  'use cache';
  cacheLife('hours');
  return fromApi<{ count: number; items: Publication[] }>('/publications', () => {
    const order = { journal: 0, chapter: 1, conference: 2, report: 3, poster: 4 } as const;
    const items = [...local.publications].sort(
      (a, b) => b.year - a.year || order[a.kind] - order[b.kind] || a.id.localeCompare(b.id, 'en', { numeric: true }),
    );
    return { count: items.length, items };
  });
}

export async function getCareer() {
  'use cache';
  cacheLife('hours');
  return fromApi('/career', () => ({
    education: local.education,
    academic: local.academic,
    bmda: local.bmda,
    earlyCareer: local.earlyCareer,
    modellingStudies: local.modellingStudies,
    courses: local.courses,
    supervision: local.supervision,
    training: local.training,
    service: local.service,
    memberships: local.memberships,
  }));
}

export async function getGallery() {
  'use cache';
  cacheLife('hours');
  return fromApi('/gallery', () => ({ stories: local.stories }));
}
