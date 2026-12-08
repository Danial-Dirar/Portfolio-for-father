import { buildCv, type Cv } from '@/lib/cv';
import type { Career, PagePhoto, PagePhotoSlot, PhotoStory, Publication, SiteContent } from '@iqh/content';

/*
  What each part of the site reads, cut from the whole content document.
  Shared by data.ts (API first, cached) and data-static.ts (the GitHub Pages
  build), so both hand the pages the same shapes.
*/

export const profileView = (c: SiteContent) => ({
  profile: c.profile,
  ledger: c.ledger,
  rechargeSteps: c.rechargeSteps,
  citationsByYear: c.citationsByYear,
  portraits: c.portraits,
});

export function publicationsView(c: SiteContent): { count: number; items: Publication[] } {
  const order = { journal: 0, chapter: 1, conference: 2, report: 3, poster: 4 } as const;
  const items = [...c.publications].sort(
    (a, b) => b.year - a.year || order[a.kind] - order[b.kind] || a.id.localeCompare(b.id, 'en', { numeric: true }),
  );
  return { count: items.length, items };
}

export const careerView = (c: SiteContent): Career => c.career;

export const galleryView = (c: SiteContent): { stories: PhotoStory[]; pagePhotos: Record<PagePhotoSlot, PagePhoto> } => ({
  stories: c.stories,
  pagePhotos: c.pagePhotos,
});

export type ProfileView = ReturnType<typeof profileView>;

/** The CV from the three parts it uses. */
export const cvFrom = (p: ProfileView, career: Career, pubs: { items: Publication[] }): Cv => buildCv(p.profile, career, pubs.items);
