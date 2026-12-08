import { bundledContent } from '@iqh/content';
import type { Cv } from '@/lib/cv';
import { careerView, cvFrom, galleryView, profileView, publicationsView } from '@/lib/content-views';

/*
  The data layer for the GitHub Pages build (STATIC_EXPORT=1), which
  next.config.ts puts in place of data.ts. There is no API and no cache:
  everything is read from packages/content while the site is built.
  Exports must match data.ts.
*/

export const CONTENT_TAG = 'content';

const content = bundledContent();

export const getProfile = async () => profileView(content);
export const getPublications = async () => publicationsView(content);
export const getCareer = async () => careerView(content);
export const getGallery = async () => galleryView(content);
export const getCv = async (): Promise<Cv> => cvFrom(profileView(content), careerView(content), publicationsView(content));
