import type { Profile } from './types.js';

export const profile: Profile = {
  name: 'Md. Iquebal Hossain',
  honorific: 'PhD',
  shortName: 'Dr Iquebal Hossain',
  title: 'Civil engineer specialising in groundwater and irrigation',
  headline: 'A civil engineer who has spent three decades on groundwater, irrigation and managed aquifer recharge in Bangladesh’s drought-prone Barind Tract.',
  currentRole: {
    title: 'Assistant Professor and Head',
    org: 'Department of Civil Engineering, Prime University',
    place: 'Dhaka',
    since: 'January 2026',
  },
  positions: [
    { role: 'Head, Department of Civil Engineering', org: 'Prime University', href: 'https://primeuniversity.ac.bd/', current: true },
    {
      role: 'Former Additional Chief Engineer',
      org: 'BMDA',
      orgFull: 'Barind Multipurpose Development Authority',
      href: 'https://bmda.gov.bd/',
      current: false,
    },
  ],
  summary: [
    'For thirty-one years he worked at the Barind Multipurpose Development Authority, rising from Assistant Engineer in a field office to Additional Chief Engineer in the planning wing. His work there spanned deep tube wells and buried-pipe networks, solar and prepaid irrigation, drinking water for villages, and the slow job of putting water back into a depleted aquifer.',
    'His doctoral research at RUET produced an onsite treatment unit that cleans pond and canal water so it can be recharged underground without clogging the wells. He now heads the Department of Civil Engineering at Prime University in Dhaka, supervises theses on groundwater sustainability, and advises national working groups on the country’s groundwater future.',
  ],
  interests: [
    'Managed aquifer recharge',
    'Groundwater development and modelling',
    'Irrigation and water management',
    'Integrated water resources management',
    'Water resources and environment',
  ],
  emails: ['mshnukali@gmail.com', 'iquebal_hossain@yahoo.com'],
  links: [
    { label: 'Google Scholar', href: 'https://scholar.google.com/citations?user=Euz_YFYAAAAJ&hl=en', kind: 'scholar' },
    { label: 'ResearchGate', href: 'https://www.researchgate.net/profile/Md-Hossain-335', kind: 'researchgate' },
    { label: 'ORCID', href: 'https://orcid.org/0009-0006-7111-3987', kind: 'orcid' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/md-iquebal-hossain-phd-0395b966', kind: 'linkedin' },
    { label: 'Prime University profile', href: 'https://primeuniversity.ac.bd/faculty-profile.php?id=39', kind: 'other' },
  ],
  metrics: {
    source: 'Google Scholar',
    asOf: '5 December 2026',
    citations: 390,
    hIndex: 12,
    i10Index: 14,
    url: 'https://scholar.google.com/citations?user=Euz_YFYAAAAJ&hl=en',
  },
};

/** Google Scholar citations per year, read 5 December 2026 (2026 is a partial year). */
export const citationsByYear: { year: number; count: number }[] = [
  { year: 2018, count: 2 },
  { year: 2019, count: 1 },
  { year: 2020, count: 6 },
  { year: 2021, count: 31 },
  { year: 2022, count: 51 },
  { year: 2023, count: 57 },
  { year: 2024, count: 56 },
  { year: 2025, count: 70 },
  { year: 2026, count: 94 },
];

/** Facts that carry the career, written as sentences rather than stat tiles. */
export const ledger: { figure: string; text: string }[] = [
  { figure: '31 years', text: 'at BMDA, from field office to Additional Chief Engineer' },
  { figure: '4,100', text: 'deep tube wells fitted with smart-card prepaid metering, so farmers pay for the water they use' },
  { figure: '2,500', text: 'tube well schemes moved onto buried pipes, cutting conveyance losses' },
  { figure: '7', text: 'regional groundwater models built with the Institute of Water Modelling' },
];

/** The recharge story, step by step. It is a real sequence, so it is numbered. */
export const rechargeSteps: { title: string; body: string; figure?: string; figureLabel?: string; ref?: string }[] = [
  {
    title: 'The water table falls',
    body: 'The Barind gets far less rain than the rest of Bangladesh, and a clay cap fifteen metres thick or more lets little of it soak in. Deep tube wells turned the tract into a rice bowl and pulled the water table down year after year.',
    figure: '15 m+',
    figureLabel: 'of clay above the aquifer',
    ref: 'J9',
  },
  {
    title: 'Catch the monsoon',
    body: 'About 2,000 km of re-excavated canals, 750 check dams and more than 3,000 ponds now hold runoff that used to drain away. Where the Padma is close, river water is lifted twice onto the terraces so fields can be watered from the surface.',
    figure: '2,000 km',
    figureLabel: 'of re-excavated canals',
    ref: 'J8',
  },
  {
    title: 'Clean it on site',
    body: 'Muddy runoff clogged early recharge wells, cutting them from 48 to 2 litres a minute. His horizontal-flow treatment unit filters the water beside the pond and is restored by backwashing.',
    figure: '97%',
    figureLabel: 'less turbidity after treatment',
    ref: 'J3',
  },
  {
    title: 'Send it down',
    body: 'Treated water flows through recharge wells past the clay into the aquifer. At the field site the water table rose 2.01 m between 2015 and 2021, and 3,315 more sites have been mapped that could return 27 million cubic metres a year.',
    figure: '+2.01 m',
    figureLabel: 'water table rise, 2015–2021',
    ref: 'J4',
  },
];
