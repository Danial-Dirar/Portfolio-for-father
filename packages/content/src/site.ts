import { academic, bmda, courses, earlyCareer, education, memberships, modellingStudies, service, supervision, training } from './career.js';
import { pagePhotos, portraits, stories } from './gallery.js';
import { citationsByYear, ledger, profile, rechargeSteps } from './profile.js';
import { publications } from './publications.js';
import type { SiteContent } from './types.js';

/**
 * The content as written in this package. The API seeds its editable store
 * from it on first run, and the web app falls back to it when the API is down.
 * Returns a fresh copy, so callers can change it freely.
 */
export function bundledContent(): SiteContent {
  return structuredClone({
    profile,
    ledger,
    rechargeSteps,
    citationsByYear,
    portraits,
    pagePhotos,
    career: { education, academic, bmda, earlyCareer, modellingStudies, courses, supervision, training, service, memberships },
    publications,
    stories,
  });
}
