import content from './content.json' with { type: 'json' };
import type { SiteContent } from './types.js';

/**
 * Everything the site shows, from content.json. The admin
 * (iquebal-hossain.github.io/admin) edits that file by committing to the
 * repository, and every commit rebuilds the site. The site build and the
 * admin both check it against siteContentSchema (schema.ts).
 * Returns a fresh copy, so callers can change it freely.
 */
export function bundledContent(): SiteContent {
  return structuredClone(content as SiteContent);
}
