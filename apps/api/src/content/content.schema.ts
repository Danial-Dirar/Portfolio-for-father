import { z } from 'zod';
import {
  pagePhotoSlots,
  type Career,
  type PagePhoto,
  type Photo,
  type PhotoStory,
  type Profile,
  type Publication,
  type SiteContent,
} from '@iqh/content';

/*
  The rules every saved document must pass. Messages are written for the
  person editing the site, who sees them next to the field that failed.
*/

const text = (max = 300) =>
  z
    .string()
    .trim()
    .min(1, 'This cannot be empty.')
    .max(max, `Keep this under ${max} characters.`);

/** Optional text: an empty box is stored as "not set". */
const optText = (max = 300) =>
  z
    .string()
    .trim()
    .max(max, `Keep this under ${max} characters.`)
    .optional()
    .transform((v) => (v ? v : undefined));

const count = z
  .number()
  .int('Use a whole number.')
  .min(0, 'Use 0 or more.')
  .max(10_000_000);
const optCount = count.optional();

const webUrl = z
  .string()
  .trim()
  .refine(
    (v) => /^https?:\/\//i.test(v) && URL.canParse(v),
    'Use a full web address starting with https://',
  );

const linkHref = z
  .string()
  .trim()
  .refine(
    (v) =>
      (/^https?:\/\//i.test(v) && URL.canParse(v)) ||
      /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
    'Use a full web address starting with https://, or mailto: and an email address.',
  );

/** "July 1994", "2025" or "Present": the site reads the year from the end. */
const monthYear = text(40).refine(
  (v) => /(\d{4}|Present)$/.test(v),
  'End with a year, like “July 1994”, or write “Present”.',
);

const photoSrc = z
  .string()
  .regex(
    /^\/(photos|api\/uploads)\/[a-z0-9-]+\.jpg$/,
    'Photo file name is not valid.',
  );

const photo = z.object({
  src: photoSrc,
  width: z.number().int().min(1).max(20_000),
  height: z.number().int().min(1).max(20_000),
  alt: text(400),
  caption: text(400),
  place: optText(160),
}) satisfies z.ZodType<Photo>;

const pagePhoto = photo.extend({
  focus: z
    .string()
    .regex(/^\d{1,3}% \d{1,3}%$/, 'Write the focus point like “50% 40%”.')
    .optional(),
}) satisfies z.ZodType<PagePhoto>;

const position = z.object({
  role: text(160),
  org: text(120),
  orgFull: optText(200),
  href: webUrl,
  current: z.boolean(),
});

const profile = z.object({
  name: text(120),
  honorific: z.string().trim().max(20),
  shortName: text(120),
  title: text(160),
  headline: text(400),
  currentRole: z.object({
    title: text(160),
    org: text(200),
    place: text(80),
    since: text(40),
  }),
  positions: z.array(position).max(6, 'Show at most 6 posts.'),
  summary: z.array(text(2000)).min(1, 'Write at least one paragraph.').max(8),
  interests: z.array(text(80)).max(20),
  emails: z
    .array(z.email('Write an email address like name@example.com.').max(200))
    .max(5),
  phone: optText(30).refine(
    (v) => !v || /^\+?[\d\s()-]{6,}$/.test(v),
    'Write the number with digits, spaces and an optional + at the start, like +880 1711 000000.',
  ),
  contactNote: optText(300),
  links: z
    .array(
      z.object({
        label: text(60),
        href: linkHref,
        kind: z.enum([
          'orcid',
          'scholar',
          'researchgate',
          'linkedin',
          'scopus',
          'email',
          'other',
        ]),
      }),
    )
    .max(12),
  metrics: z
    .object({
      source: text(60),
      asOf: text(40),
      citations: optCount,
      hIndex: optCount,
      i10Index: optCount,
      url: webUrl.optional().or(z.literal('').transform(() => undefined)),
    })
    .optional(),
}) satisfies z.ZodType<Profile>;

const publication = z.object({
  id: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{1,3}\d{1,4}$/, 'Use a short id like J12 or C3.'),
  kind: z.enum(['journal', 'chapter', 'conference', 'report', 'poster']),
  year: z.number().int('Use a whole year.').min(1950).max(2100),
  title: text(400),
  authors: text(800),
  venue: text(300),
  details: optText(300),
  doi: optText(160).refine(
    (v) => !v || /^10\.\S+\/\S+$/.test(v),
    'A DOI starts with 10. and has a slash, like 10.1007/s13201-025-02665-1.',
  ),
  status: z.enum(['accepted', 'in preparation']).optional(),
  topics: z
    .array(
      z.enum([
        'Managed aquifer recharge',
        'Groundwater',
        'Irrigation',
        'Water management',
        'Machine learning',
        'Remote sensing',
        'Water quality',
        'Materials',
      ]),
    )
    .max(8),
  featured: z.boolean().optional(),
  summary: optText(600),
  citations: optCount,
}) satisfies z.ZodType<Publication>;

const role = z.object({
  title: text(200),
  unit: optText(300),
  start: monthYear,
  end: monthYear,
  points: z.array(text(1200)).max(20),
  projects: z.array(text(300)).max(30).optional(),
});

const organisation = z.object({
  name: text(200),
  place: optText(80),
  start: monthYear,
  end: monthYear,
  roles: z.array(role).min(1, 'Add at least one post.').max(30),
});

const career = z.object({
  education: z
    .array(
      z.object({
        degree: text(200),
        institution: text(200),
        year: z.number().int('Use a whole year.').min(1950).max(2100),
        grade: optText(80),
        thesis: optText(400),
        supervisor: optText(160),
      }),
    )
    .max(10),
  academic: z.array(organisation).max(15),
  bmda: organisation,
  earlyCareer: organisation,
  modellingStudies: z
    .array(z.object({ title: text(400), years: text(20) }))
    .max(30),
  courses: z.array(text(200)).max(40),
  supervision: z
    .array(z.object({ title: text(300), body: text(1200), date: optText(40) }))
    .max(30),
  training: z
    .array(
      z.object({
        title: text(300),
        provider: text(300),
        date: text(40),
        note: optText(300),
      }),
    )
    .max(80),
  service: z
    .array(z.object({ role: text(200), body: text(600), date: text(60) }))
    .max(40),
  memberships: z
    .array(z.object({ title: text(80), body: text(200), id: text(40) }))
    .max(20),
}) satisfies z.ZodType<Career>;

const story = z.object({
  id: z
    .string()
    .regex(/^[a-z0-9-]{1,40}$/, 'Use lowercase letters, numbers and dashes.'),
  title: text(100),
  lede: text(800),
  photos: z.array(photo).max(300),
}) satisfies z.ZodType<PhotoStory>;

export const contentShape = {
  profile,
  ledger: z
    .array(z.object({ figure: text(40), text: text(200) }))
    .length(2, 'The key figures band needs exactly two of these.'),
  rechargeSteps: z
    .array(
      z.object({
        title: text(120),
        body: text(1500),
        figure: optText(40),
        figureLabel: optText(120),
        ref: optText(12),
      }),
    )
    .min(1)
    .max(8),
  citationsByYear: z
    .array(z.object({ year: z.number().int().min(1950).max(2100), count }))
    .min(1)
    .max(60),
  portraits: z.object({ formal: photo, field: photo }),
  pagePhotos: z.object(
    Object.fromEntries(
      pagePhotoSlots.map((slot) => [slot, pagePhoto]),
    ) as Record<(typeof pagePhotoSlots)[number], typeof pagePhoto>,
  ),
  career,
  publications: z.array(publication).max(500),
  stories: z.array(story).max(30),
};

export const siteContentSchema = z
  .object(contentShape)
  .superRefine((doc, ctx) => {
    const ids = new Set<string>();
    doc.publications.forEach((p, i) => {
      const key = p.id.toLowerCase();
      if (ids.has(key))
        ctx.addIssue({
          code: 'custom',
          path: ['publications', i, 'id'],
          message: `Another publication already uses the id ${p.id}.`,
        });
      ids.add(key);
    });
    doc.rechargeSteps.forEach((s, i) => {
      if (s.ref && !ids.has(s.ref.toLowerCase()))
        ctx.addIssue({
          code: 'custom',
          path: ['rechargeSteps', i, 'ref'],
          message: `No publication has the id ${s.ref}.`,
        });
    });
    const storyIds = new Set<string>();
    doc.stories.forEach((s, i) => {
      if (storyIds.has(s.id))
        ctx.addIssue({
          code: 'custom',
          path: ['stories', i, 'id'],
          message: `Another photo group already uses the id ${s.id}.`,
        });
      storyIds.add(s.id);
    });
    const years = doc.citationsByYear.map((c) => c.year);
    if (years.some((y, i) => i > 0 && y <= years[i - 1]!))
      ctx.addIssue({
        code: 'custom',
        path: ['citationsByYear'],
        message: 'List each year once, oldest first.',
      });
  }) satisfies z.ZodType<SiteContent>;

/**
 * A save from the admin: any subset of the document's sections. Only the
 * section names are checked here; the store validates the merged document,
 * so errors come back with paths the editor can point to.
 */
export const contentPatchSchema = z
  .object({
    baseVersion: z.number().int().min(0),
    changes: z
      .object(
        Object.fromEntries(
          Object.keys(contentShape).map((k) => [k, z.unknown()]),
        ) as Record<keyof typeof contentShape, z.ZodUnknown>,
      )
      .partial()
      .strict(),
  })
  .strict();

export type ContentIssue = { path: (string | number)[]; message: string };

export function toIssues(error: z.ZodError): ContentIssue[] {
  return error.issues.map((i) => ({
    path: i.path.filter((p): p is string | number => typeof p !== 'symbol'),
    message: i.message,
  }));
}
