import type { Career, Organisation, Profile, Publication, PublicationKind } from '@iqh/content';
import { getCareer, getProfile, getPublications } from '@/lib/data';

/*
  The CV, built from the same content the site and the admin use, so it is
  never out of date. The web page (/cv) and the PDF (/cv/pdf) both render
  this model. Personal details (birth date, home address, referees) are not
  part of the content and never appear here.
*/

export interface CvEntry {
  heading: string;
  sub?: string;
  when?: string;
  notes?: string[];
}

export interface CvSection {
  id: string;
  title: string;
  entries?: CvEntry[];
  /** Short items shown inline, separated by semicolons. */
  list?: string[];
  publications?: { title: string; items: Publication[] }[];
  /** A line under the heading, like the Scholar numbers. */
  lead?: string;
}

export interface Cv {
  name: string;
  honorific: string;
  title: string;
  post: string;
  contact: { label: string; value: string; href?: string }[];
  summary: string[];
  sections: CvSection[];
}

const range = (start: string, end: string) => (start === end ? start : `${start} – ${end}`);

const KIND_ORDER: PublicationKind[] = ['journal', 'chapter', 'conference', 'report', 'poster'];
const KIND_TITLE: Record<PublicationKind, string> = {
  journal: 'Journal articles',
  chapter: 'Book chapters',
  conference: 'Conference papers',
  report: 'Technical reports',
  poster: 'Posters',
};

/** The name used in the author lists, so the CV can set it in bold. */
export const OWN_NAME = 'Hossain MI';

/** One organisation becomes one entry per post held there. */
function posts(org: Organisation): CvEntry[] {
  return org.roles.map((r) => ({
    heading: r.title,
    sub: [r.unit, org.name, org.place].filter(Boolean).join(', '),
    when: range(r.start, r.end),
    notes: [...r.points, ...(r.projects?.length ? [`Projects: ${r.projects.join('; ')}.`] : [])],
  }));
}

const shortUrl = (href: string) => href.replace(/^https?:\/\/(www\.)?/, '').replace(/[?#].*$/, '').replace(/\/$/, '');

export function buildCv(profile: Profile, career: Career, publications: Publication[]): Cv {
  const m = profile.metrics;
  const byKind = KIND_ORDER.map((kind) => ({
    title: KIND_TITLE[kind],
    items: publications
      .filter((p) => p.kind === kind)
      .sort((a, b) => b.year - a.year || a.id.localeCompare(b.id, 'en', { numeric: true })),
  })).filter((g) => g.items.length > 0);

  const sections: CvSection[] = [
    { id: 'interests', title: 'Research interests', list: profile.interests },
    {
      id: 'education',
      title: 'Education',
      entries: career.education.map((e) => ({
        heading: e.degree,
        sub: e.institution,
        when: String(e.year),
        notes: [e.grade, e.thesis && `Thesis: ${e.thesis}`, e.supervisor && `Supervisor: ${e.supervisor}`].filter((n): n is string => Boolean(n)),
      })),
    },
    {
      id: 'employment',
      title: 'Employment',
      entries: [...career.academic.flatMap(posts), ...posts(career.bmda), ...posts(career.earlyCareer)],
    },
    {
      id: 'models',
      title: 'Groundwater modelling studies',
      lead: 'Supervised for BMDA, with the Institute of Water Modelling.',
      entries: career.modellingStudies.map((s) => ({ heading: s.title, when: s.years })),
    },
    {
      id: 'teaching',
      title: 'Teaching and supervision',
      list: career.courses,
      entries: career.supervision.map((s) => ({ heading: s.title, when: s.date, notes: [s.body] })),
    },
    {
      id: 'publications',
      title: 'Publications',
      lead:
        m && m.citations !== undefined
          ? `${m.source}, ${m.asOf}: ${m.citations} citations, h-index ${m.hIndex ?? '–'}, i10-index ${m.i10Index ?? '–'}.`
          : undefined,
      publications: byKind,
    },
    {
      id: 'training',
      title: 'Professional training',
      entries: career.training.map((t) => ({ heading: t.title, sub: t.provider, when: t.date, notes: t.note ? [t.note] : undefined })),
    },
    {
      id: 'service',
      title: 'Committees and service',
      entries: career.service.map((s) => ({ heading: s.role, sub: s.body, when: s.date })),
    },
    {
      id: 'memberships',
      title: 'Memberships',
      entries: career.memberships.map((ms) => ({ heading: `${ms.title}, ${ms.body}`, when: `No. ${ms.id}` })),
    },
  ].filter((s) => (s.entries?.length ?? 0) + (s.list?.length ?? 0) + (s.publications?.length ?? 0) > 0);

  const contact: Cv['contact'] = [
    ...profile.emails.map((e) => ({ label: 'Email', value: e, href: `mailto:${e}` })),
    ...(profile.phone ? [{ label: 'Phone', value: profile.phone, href: `tel:${profile.phone.replace(/[^\d+]/g, '')}` }] : []),
    ...profile.links
      .filter((l) => l.kind !== 'email')
      .map((l) => ({ label: l.label, value: shortUrl(l.href), href: l.href })),
  ];

  return {
    name: profile.name,
    honorific: profile.honorific,
    title: profile.title,
    post: `${profile.currentRole.title}, ${profile.currentRole.org}, ${profile.currentRole.place}`,
    contact,
    summary: profile.summary,
    sections,
  };
}

export async function getCv(): Promise<Cv> {
  const [{ profile }, career, pubs] = await Promise.all([getProfile(), getCareer(), getPublications()]);
  return buildCv(profile, career, pubs.items);
}

/** Authors split so that his own name can be set in bold. */
export const authorParts = (authors: string) => authors.split(new RegExp(`(${OWN_NAME})`));

/** A publication as one citation, without the authors. */
export function citation(p: Publication) {
  const status = p.status === 'accepted' ? ' Accepted.' : p.status === 'in preparation' ? ' In preparation.' : '';
  return {
    year: `(${p.year}).`,
    title: `${p.title.replace(/\.$/, '')}.`,
    venue: p.venue,
    rest: `${p.details ? `, ${p.details}` : ''}.${status}`,
    doi: p.doi,
  };
}
