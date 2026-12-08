import type { Organisation, Publication, SiteContent } from '@iqh/content';

/*
  What each admin page edits, described as fields. Keys are paths relative to
  the value they sit in ("profile.name"); lists and groups nest. Labels and
  hints are written for the person whose site this is, not for developers.
*/

type Item = Record<string, unknown>;

export type Field =
  | { type: 'section'; title: string; hint?: string; fields: Field[] }
  | { type: 'text'; key: string; label: string; hint?: string; input?: 'text' | 'url' | 'email'; placeholder?: string; short?: boolean }
  | { type: 'textarea'; key: string; label: string; hint?: string; rows?: number }
  | { type: 'number'; key: string; label: string; hint?: string }
  | { type: 'select'; key: string; label: string; hint?: string; options: { value: string; label: string }[]; allowEmpty?: string }
  | { type: 'checkbox'; key: string; label: string; hint?: string }
  | { type: 'checkboxes'; key: string; label: string; hint?: string; options: string[] }
  | { type: 'strings'; key: string; label: string; hint?: string; itemLabel: string; multiline?: boolean; input?: 'text' | 'email' }
  | { type: 'group'; key: string; label: string; hint?: string; fields: Field[] }
  | {
      type: 'list';
      key: string;
      label: string;
      hint?: string;
      itemLabel: string;
      summary: (item: Item, index: number) => string;
      fields: Field[];
      empty?: () => object;
      /** A fixed number of items: no adding, removing or reordering. */
      fixed?: boolean;
      searchable?: boolean;
      addAt?: 'start' | 'end';
    };

export interface SectionDef {
  slug: string;
  nav: string;
  title: string;
  intro: string;
  keys: (keyof SiteContent)[];
  fields: Field[];
}

const monthYearHint = 'Month and year, like “July 1994”.';

const orgFields: Field[] = [
  { type: 'text', key: 'name', label: 'Organisation' },
  { type: 'text', key: 'place', label: 'Place', hint: 'Optional.', short: true },
  { type: 'text', key: 'start', label: 'From', hint: monthYearHint, short: true },
  { type: 'text', key: 'end', label: 'To', hint: 'Month and year, or “Present”.', short: true },
  {
    type: 'list',
    key: 'roles',
    label: 'Posts held here',
    hint: 'Newest first. The site shows the first point under each post.',
    itemLabel: 'post',
    summary: (r) => `${r.title} (${r.start} to ${r.end})`,
    empty: () => ({ title: '', start: '', end: '', points: [] }),
    addAt: 'start',
    fields: [
      { type: 'text', key: 'title', label: 'Post' },
      { type: 'text', key: 'unit', label: 'Department or office', hint: 'Optional.' },
      { type: 'text', key: 'start', label: 'From', hint: monthYearHint, short: true },
      { type: 'text', key: 'end', label: 'To', hint: 'Month and year, or “Present”.', short: true },
      { type: 'strings', key: 'points', label: 'What he did', itemLabel: 'point', multiline: true },
      { type: 'strings', key: 'projects', label: 'Projects', hint: 'Optional.', itemLabel: 'project' },
    ],
  },
];

const orgEmpty = (): Organisation => ({ name: '', start: '', end: 'Present', roles: [{ title: '', start: '', end: 'Present', points: [] }] });

const topics = [
  'Managed aquifer recharge',
  'Groundwater',
  'Irrigation',
  'Water management',
  'Machine learning',
  'Remote sensing',
  'Water quality',
  'Materials',
];

export const sections: SectionDef[] = [
  {
    slug: 'profile',
    nav: 'Profile',
    title: 'Profile',
    intro: 'His name, the opening of the page, the About paragraphs, and his links.',
    keys: ['profile'],
    fields: [
      {
        type: 'section',
        title: 'Name and opening',
        fields: [
          { type: 'text', key: 'profile.name', label: 'Full name' },
          { type: 'text', key: 'profile.honorific', label: 'Degree after the name', hint: 'Shown after a comma, as in “Md. Iquebal Hossain, PhD”. Leave empty for none.', short: true },
          { type: 'text', key: 'profile.shortName', label: 'Name in the top bar', hint: 'Also used in browser tab titles.' },
          { type: 'text', key: 'profile.title', label: 'Title under the name' },
          { type: 'textarea', key: 'profile.headline', label: 'Opening sentence', rows: 3 },
        ],
      },
      {
        type: 'section',
        title: 'Posts under the name',
        hint: 'The current post first. Each organisation name links to its website.',
        fields: [
          {
            type: 'list',
            key: 'profile.positions',
            label: 'Posts',
            itemLabel: 'post',
            summary: (p) => `${p.role}, ${p.org}`,
            empty: () => ({ role: '', org: '', href: 'https://', current: false }),
            fields: [
              { type: 'text', key: 'role', label: 'Post', placeholder: 'Head, Department of Civil Engineering' },
              { type: 'text', key: 'org', label: 'Organisation, as shown', placeholder: 'Prime University' },
              { type: 'text', key: 'orgFull', label: 'Full name of the organisation', hint: 'Optional. Shown when someone points at a short name like BMDA.' },
              { type: 'text', key: 'href', label: 'Organisation website', input: 'url' },
              { type: 'checkbox', key: 'current', label: 'He holds this post now' },
            ],
          },
        ],
      },
      {
        type: 'section',
        title: 'About',
        fields: [{ type: 'strings', key: 'profile.summary', label: 'Paragraphs', itemLabel: 'paragraph', multiline: true }],
      },
      {
        type: 'section',
        title: 'Research interests',
        fields: [{ type: 'strings', key: 'profile.interests', label: 'Interests', itemLabel: 'interest' }],
      },
      {
        type: 'section',
        title: 'Profile links',
        hint: 'Google Scholar, ResearchGate, ORCID and LinkedIn appear as buttons in the opening.',
        fields: [
          {
            type: 'list',
            key: 'profile.links',
            label: 'Links',
            itemLabel: 'link',
            summary: (l) => String(l.label),
            empty: () => ({ label: '', href: 'https://', kind: 'other' }),
            fields: [
              { type: 'text', key: 'label', label: 'Name of the link' },
              { type: 'text', key: 'href', label: 'Web address', input: 'url' },
              {
                type: 'select',
                key: 'kind',
                label: 'Kind',
                options: [
                  { value: 'scholar', label: 'Google Scholar' },
                  { value: 'researchgate', label: 'ResearchGate' },
                  { value: 'orcid', label: 'ORCID' },
                  { value: 'linkedin', label: 'LinkedIn' },
                  { value: 'scopus', label: 'Scopus' },
                  { value: 'other', label: 'Other (not shown as a button)' },
                ],
              },
            ],
          },
        ],
      },
      {
        type: 'section',
        title: 'Contact',
        fields: [
          { type: 'textarea', key: 'profile.contactNote', label: 'Opening sentence of the contact section', rows: 2 },
          { type: 'strings', key: 'profile.emails', label: 'Email addresses', itemLabel: 'email address', input: 'email' },
          { type: 'text', key: 'profile.phone', label: 'Phone number', hint: 'Optional. Leave empty to keep it off the site. Anyone can see it once it is here.', placeholder: '+880 1711 000000', short: true },
          {
            type: 'group',
            key: 'profile.currentRole',
            label: 'Post shown beside the contact form',
            fields: [
              { type: 'text', key: 'title', label: 'Post' },
              { type: 'text', key: 'org', label: 'Department and university' },
              { type: 'text', key: 'place', label: 'City', short: true },
              { type: 'text', key: 'since', label: 'Since', hint: monthYearHint, short: true },
            ],
          },
        ],
      },
      {
        type: 'section',
        title: 'Citation numbers',
        hint: 'Copy these from his Google Scholar page now and then.',
        fields: [
          {
            type: 'group',
            key: 'profile.metrics',
            label: 'Google Scholar',
            fields: [
              { type: 'number', key: 'citations', label: 'Citations' },
              { type: 'number', key: 'hIndex', label: 'h-index' },
              { type: 'number', key: 'i10Index', label: 'i10-index' },
              { type: 'text', key: 'asOf', label: 'Date you read them', placeholder: '5 December 2026', short: true },
              { type: 'text', key: 'source', label: 'Source', short: true },
              { type: 'text', key: 'url', label: 'Web address of the page', input: 'url' },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'figures',
    nav: 'Key figures and research',
    title: 'Key figures and research',
    intro: 'The numbers under the opening, the citations chart, and the four steps in the Research section.',
    keys: ['ledger', 'citationsByYear', 'rechargeSteps'],
    fields: [
      {
        type: 'section',
        title: 'Key figures',
        hint: 'The first two numbers in the band under the opening. The other two count themselves: publications from the Publications page, citations from the Profile page.',
        fields: [
          {
            type: 'list',
            key: 'ledger',
            label: 'Figures',
            itemLabel: 'figure',
            fixed: true,
            summary: (l) => `${l.figure} ${l.text}`,
            fields: [
              { type: 'text', key: 'figure', label: 'Number', hint: 'The second one also sets the dots: one for every 50.', short: true },
              { type: 'text', key: 'text', label: 'Words after it' },
            ],
          },
        ],
      },
      {
        type: 'section',
        title: 'Citations per year',
        hint: 'From the bar chart on Google Scholar, oldest year first. The last year is drawn pale because it is not over yet.',
        fields: [
          {
            type: 'list',
            key: 'citationsByYear',
            label: 'Years',
            itemLabel: 'year',
            summary: (c) => `${c.year}: ${c.count} citations`,
            empty: () => ({ year: 2027, count: 0 }),
            fields: [
              { type: 'number', key: 'year', label: 'Year' },
              { type: 'number', key: 'count', label: 'Citations that year' },
            ],
          },
        ],
      },
      {
        type: 'section',
        title: 'Research: the recharge story',
        hint: 'The steps a visitor clicks through in the Research section.',
        fields: [
          {
            type: 'list',
            key: 'rechargeSteps',
            label: 'Steps',
            itemLabel: 'step',
            summary: (s) => String(s.title),
            empty: () => ({ title: '', body: '' }),
            fields: [
              { type: 'text', key: 'title', label: 'Heading' },
              { type: 'textarea', key: 'body', label: 'Text', rows: 5 },
              { type: 'text', key: 'figure', label: 'Big number', hint: 'Optional, like “2,000 km”.', short: true },
              { type: 'text', key: 'figureLabel', label: 'Words under the number', hint: 'Optional.' },
              { type: 'text', key: 'ref', label: 'Paper it cites', hint: 'Optional. The id from the Publications page, like J4.', short: true },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'career',
    nav: 'Career',
    title: 'Career',
    intro: 'Education, jobs, teaching, training and service.',
    keys: ['career'],
    fields: [
      {
        type: 'section',
        title: 'Education',
        fields: [
          {
            type: 'list',
            key: 'career.education',
            label: 'Degrees',
            itemLabel: 'degree',
            summary: (e) => `${e.degree}, ${e.year}`,
            empty: () => ({ degree: '', institution: '', year: 2026 }),
            addAt: 'start',
            fields: [
              { type: 'text', key: 'degree', label: 'Degree' },
              { type: 'text', key: 'institution', label: 'University' },
              { type: 'number', key: 'year', label: 'Year' },
              { type: 'text', key: 'grade', label: 'Result', hint: 'Optional.', short: true },
              { type: 'textarea', key: 'thesis', label: 'Thesis title', hint: 'Optional.', rows: 2 },
              { type: 'text', key: 'supervisor', label: 'Supervisor', hint: 'Optional.' },
            ],
          },
        ],
      },
      {
        type: 'section',
        title: 'Universities',
        hint: 'Shown first on the Experience timeline. Put the current one first.',
        fields: [
          {
            type: 'list',
            key: 'career.academic',
            label: 'Universities',
            itemLabel: 'university',
            summary: (o) => `${o.name} (${o.start} to ${o.end})`,
            empty: orgEmpty,
            addAt: 'start',
            fields: orgFields,
          },
        ],
      },
      {
        type: 'section',
        title: 'BMDA',
        hint: 'The years here also draw the staircase in the key figures band.',
        fields: [{ type: 'group', key: 'career.bmda', label: 'Barind Multipurpose Development Authority', fields: orgFields }],
      },
      {
        type: 'section',
        title: 'Before BMDA',
        fields: [{ type: 'group', key: 'career.earlyCareer', label: 'Early career', fields: orgFields }],
      },
      {
        type: 'section',
        title: 'Groundwater model studies',
        fields: [
          {
            type: 'list',
            key: 'career.modellingStudies',
            label: 'Studies',
            itemLabel: 'study',
            summary: (s) => `${s.years}: ${s.title}`,
            empty: () => ({ title: '', years: '' }),
            fields: [
              { type: 'textarea', key: 'title', label: 'Study', rows: 2 },
              { type: 'text', key: 'years', label: 'Years', placeholder: '2013–2015', short: true },
            ],
          },
        ],
      },
      {
        type: 'section',
        title: 'Teaching and supervision',
        fields: [
          { type: 'strings', key: 'career.courses', label: 'Courses he teaches', itemLabel: 'course' },
          {
            type: 'list',
            key: 'career.supervision',
            label: 'Supervision',
            itemLabel: 'entry',
            summary: (s) => String(s.title),
            empty: () => ({ title: '', body: '' }),
            fields: [
              { type: 'text', key: 'title', label: 'Role' },
              { type: 'textarea', key: 'body', label: 'Details', rows: 3 },
              { type: 'text', key: 'date', label: 'Year', hint: 'Optional.', short: true },
            ],
          },
        ],
      },
      {
        type: 'section',
        title: 'Service and memberships',
        fields: [
          {
            type: 'list',
            key: 'career.service',
            label: 'Committees and panels',
            itemLabel: 'entry',
            summary: (s) => `${s.role}: ${String(s.body).slice(0, 60)}`,
            empty: () => ({ role: '', body: '', date: '' }),
            addAt: 'start',
            fields: [
              { type: 'text', key: 'role', label: 'Role' },
              { type: 'textarea', key: 'body', label: 'Committee or panel', rows: 2 },
              { type: 'text', key: 'date', label: 'When', short: true },
            ],
          },
          {
            type: 'list',
            key: 'career.memberships',
            label: 'Memberships',
            itemLabel: 'membership',
            summary: (m) => `${m.title}, ${m.body}`,
            empty: () => ({ title: '', body: '', id: '' }),
            fields: [
              { type: 'text', key: 'title', label: 'Grade', placeholder: 'Fellow', short: true },
              { type: 'text', key: 'body', label: 'Institution' },
              { type: 'text', key: 'id', label: 'Membership number', short: true },
            ],
          },
        ],
      },
      {
        type: 'section',
        title: 'Professional training',
        fields: [
          {
            type: 'list',
            key: 'career.training',
            label: 'Courses attended',
            itemLabel: 'course',
            summary: (t) => `${t.title} (${t.date})`,
            empty: () => ({ title: '', provider: '', date: '' }),
            addAt: 'start',
            searchable: true,
            fields: [
              { type: 'text', key: 'title', label: 'Course' },
              { type: 'text', key: 'provider', label: 'Given by' },
              { type: 'text', key: 'date', label: 'When', hint: monthYearHint, short: true },
              { type: 'text', key: 'note', label: 'Note', hint: 'Optional.' },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'publications',
    nav: 'Publications',
    title: 'Publications',
    intro: 'Every paper, chapter and report. The site sorts them by year, so the order here does not matter.',
    keys: ['publications'],
    fields: [
      {
        type: 'list',
        key: 'publications',
        label: 'Publications',
        itemLabel: 'publication',
        searchable: true,
        addAt: 'start',
        summary: (p) => `${p.id}  ${p.title} (${p.year})`,
        empty: (): Publication => ({ id: '', kind: 'journal', year: 2026, title: '', authors: '', venue: '', topics: [] }),
        fields: [
          { type: 'text', key: 'id', label: 'Id', hint: 'A letter for the kind and a number: J for journal, B for book chapter, C for conference, R for report.', short: true },
          {
            type: 'select',
            key: 'kind',
            label: 'Kind',
            options: [
              { value: 'journal', label: 'Journal article' },
              { value: 'chapter', label: 'Book chapter' },
              { value: 'conference', label: 'Conference paper' },
              { value: 'report', label: 'Technical report' },
              { value: 'poster', label: 'Poster' },
            ],
          },
          { type: 'number', key: 'year', label: 'Year' },
          { type: 'textarea', key: 'title', label: 'Title', rows: 2 },
          { type: 'textarea', key: 'authors', label: 'Authors', hint: 'As on the paper, like “Hossain MI, Bari MN”.', rows: 2 },
          { type: 'text', key: 'venue', label: 'Journal, book or conference' },
          { type: 'text', key: 'details', label: 'Volume, issue and pages', hint: 'Optional, like “15(11):272, Springer Nature”.' },
          { type: 'text', key: 'doi', label: 'DOI', hint: 'Optional, like 10.1007/s13201-025-02665-1.' },
          {
            type: 'select',
            key: 'status',
            label: 'Status',
            allowEmpty: 'Published',
            options: [
              { value: 'accepted', label: 'Accepted' },
              { value: 'in preparation', label: 'In preparation' },
            ],
          },
          { type: 'checkboxes', key: 'topics', label: 'Topics', options: topics },
          { type: 'checkbox', key: 'featured', label: 'Show it under “Start with these”' },
          { type: 'textarea', key: 'summary', label: 'One-sentence summary', hint: 'Shown for papers under “Start with these”.', rows: 2 },
          { type: 'number', key: 'citations', label: 'Citations', hint: 'Optional.' },
        ],
      },
    ],
  },
];

export const sectionBySlug = (slug: string) => sections.find((s) => s.slug === slug);
