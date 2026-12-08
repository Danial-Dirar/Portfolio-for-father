export type PublicationKind = 'journal' | 'chapter' | 'conference' | 'report' | 'poster';

export type Topic =
  | 'Managed aquifer recharge'
  | 'Groundwater'
  | 'Irrigation'
  | 'Water management'
  | 'Machine learning'
  | 'Remote sensing'
  | 'Water quality'
  | 'Materials';

export interface Publication {
  /** Stable id matching the CV numbering, e.g. "J3", "C12". */
  id: string;
  kind: PublicationKind;
  year: number;
  title: string;
  authors: string;
  venue: string;
  /** Volume, issue, pages, publisher, place and dates. */
  details?: string;
  doi?: string;
  status?: 'accepted' | 'in preparation';
  topics: Topic[];
  /** Hand-picked papers shown first. */
  featured?: boolean;
  /** One-sentence plain-language summary for featured papers. */
  summary?: string;
  /** Citation count from OpenAlex/Scholar when known. */
  citations?: number;
}

export interface Role {
  title: string;
  unit?: string;
  start: string;
  end: string;
  points: string[];
  projects?: string[];
}

export interface Organisation {
  name: string;
  place?: string;
  start: string;
  end: string;
  roles: Role[];
}

export interface Education {
  degree: string;
  institution: string;
  year: number;
  grade?: string;
  thesis?: string;
  supervisor?: string;
}

export interface Photo {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  /** Where and when, as far as it is known. */
  place?: string;
}

export interface PhotoStory {
  id: string;
  title: string;
  lede: string;
  photos: Photo[];
}

export interface Training {
  title: string;
  provider: string;
  date: string;
  note?: string;
}

export interface Service {
  role: string;
  body: string;
  date: string;
}

export interface Link {
  label: string;
  href: string;
  kind: 'orcid' | 'scholar' | 'researchgate' | 'linkedin' | 'scopus' | 'email' | 'other';
}

export interface Metrics {
  source: string;
  asOf: string;
  citations?: number;
  hIndex?: number;
  i10Index?: number;
  url?: string;
}

export interface Position {
  role: string;
  /** Short name shown as the link, e.g. "BMDA". */
  org: string;
  /** Full name, given to the link as its title when `org` is an abbreviation. */
  orgFull?: string;
  href: string;
  current: boolean;
}

export interface Profile {
  name: string;
  honorific: string;
  shortName: string;
  /** How he is introduced: a civil engineer first, water second. */
  title: string;
  headline: string;
  currentRole: { title: string; org: string; place: string; since: string };
  /** Shown under his name: the current post first, then the former one. */
  positions: Position[];
  summary: string[];
  interests: string[];
  emails: string[];
  links: Link[];
  metrics?: Metrics;
}
