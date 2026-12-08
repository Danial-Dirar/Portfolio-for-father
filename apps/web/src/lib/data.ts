import { bundledContent, siteContentSchema, toIssues, type SiteContent } from '@iqh/content';
import type { Cv } from '@/lib/cv';
import { careerView, cvFrom, galleryView, profileView, publicationsView } from '@/lib/content-views';

/*
  The site's content, read from packages/content/src/content.json while the
  site is built. It is checked against the same rules the admin uses; if a
  save ever broke them, the build stops here and the live site keeps the
  last good version.
*/

function load(): SiteContent {
  const result = siteContentSchema.safeParse(bundledContent());
  if (!result.success) {
    const lines = toIssues(result.error)
      .slice(0, 10)
      .map((i) => `  ${i.path.join('.')}: ${i.message}`);
    throw new Error(`content.json does not pass the content rules:\n${lines.join('\n')}`);
  }
  return result.data;
}

const content = load();

export const getProfile = async () => profileView(content);
export const getPublications = async () => publicationsView(content);
export const getCareer = async () => careerView(content);
export const getGallery = async () => galleryView(content);
export const getCv = async (): Promise<Cv> => cvFrom(profileView(content), careerView(content), publicationsView(content));
