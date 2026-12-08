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

/** A headline number on the home page, with the sentence that explains it. */
export interface LedgerEntry {
  figure: string;
  text: string;
}

export interface RechargeStep {
  title: string;
  body: string;
  figure?: string;
  figureLabel?: string;
  /** Publication id the step cites, e.g. "J4". */
  ref?: string;
}

export interface YearCount {
  year: number;
  count: number;
}

export interface ModellingStudy {
  title: string;
  years: string;
}

export interface Supervision {
  title: string;
  body: string;
  date?: string;
}

export interface Membership {
  title: string;
  body: string;
  id: string;
}

export interface Career {
  education: Education[];
  academic: Organisation[];
  bmda: Organisation;
  earlyCareer: Organisation;
  modellingStudies: ModellingStudy[];
  courses: string[];
  supervision: Supervision[];
  training: Training[];
  service: Service[];
  memberships: Membership[];
}

/** A photo placed in a fixed spot on the home page; `focus` is its CSS object-position. */
export interface PagePhoto extends Photo {
  focus?: string;
}

export const pagePhotoSlots = ['hero', 'heroInset', 'research1', 'research2', 'research3', 'career'] as const;
export type PagePhotoSlot = (typeof pagePhotoSlots)[number];

export interface Portraits {
  /** Used when the site is shared (Open Graph) and in search results. */
  formal: Photo;
  field: Photo;
}

/** Everything the admin can edit, stored by the API as one document. */
export interface SiteContent {
  profile: Profile;
  ledger: LedgerEntry[];
  rechargeSteps: RechargeStep[];
  citationsByYear: YearCount[];
  portraits: Portraits;
  pagePhotos: Record<PagePhotoSlot, PagePhoto>;
  career: Career;
  publications: Publication[];
  stories: PhotoStory[];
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
  /** Optional; shown in the contact section only when set. */
  phone?: string;
  /** The sentence that opens the contact section. */
  contactNote?: string;
  links: Link[];
  metrics?: Metrics;
}
