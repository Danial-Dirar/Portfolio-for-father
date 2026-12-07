import Image from 'next/image';
import type { CSSProperties, ReactNode } from 'react';
import { Geologica } from 'next/font/google';
import { landscapes, type Photo } from '@iqh/content';
import { getCareer, getGallery, getProfile, getPublications } from '@/lib/data';
import { PictureWindow, PlateButton, SectionNav, WindowPanel, type Plate } from '@/components/preview/PictureWindow';
import { CitationChart } from '@/components/CitationChart';
import { ContactForm } from '@/components/ContactForm';
import { PublicationExplorer } from '@/components/PublicationExplorer';

export const metadata = { title: 'Direction E: Picture window', robots: { index: false } };

const geologica = Geologica({ subsets: ['latin'], axes: ['SHRP'], variable: '--font-geologica', display: 'swap' });

/*
  Paper, ink and one water blue. The photographs bring the colour.
  The shared components read the site tokens, so they are set here too,
  and both font tokens point at Geologica.
*/
const page = {
  '--surface': '#f6f7f5',
  '--surface-2': '#eceeea',
  '--rule': '#d7dcd9',
  '--text': '#14292e',
  '--text-soft': '#55676c',
  '--accent': '#1d5fa8',
  '--accent-text': '#1d5fa8',
  '--recharge-soft': '#dbe7f5',
  '--clay-text': '#8a5a1c',
  '--font-newsreader': 'var(--font-geologica)',
  '--font-schibsted': 'var(--font-geologica)',
  fontFamily: 'var(--font-geologica), ui-sans-serif, system-ui, sans-serif',
  fontFeatureSettings: "'kern', 'liga'",
} as CSSProperties;

/** Contact band: Bangladesh green instead of the site's deep teal. */
const band = {
  '--deep': '#0f3b31',
  '--deep-2': '#16493d',
  '--deep-ink': '#eef4ef',
  '--deep-soft': '#a9c4b8',
  '--aqua': '#bfe3a6',
} as CSSProperties;

const display = { fontVariationSettings: "'SHRP' 40" } as CSSProperties;

const SECTIONS = [
  { id: 'intro', label: 'Overview' },
  { id: 'about', label: 'About' },
  { id: 'research', label: 'Research' },
  { id: 'publications', label: 'Publications' },
  { id: 'career', label: 'Career' },
  { id: 'teaching', label: 'Teaching' },
  { id: 'field', label: 'Field archive' },
  { id: 'contact', label: 'Contact' },
];

/** The photograph each part of the page shows in the window. */
const SCENES: Record<string, string> = {
  intro: 'prime-ai-seminar',
  about: 'in-the-paddy',
  research: 'barind-flipchart',
  step1: 'dtw-pump-house',
  step2: 'barind-field-visit',
  step3: 'pond-users-meeting',
  step4: 'canal-bridge',
  publications: 'renew-session',
  career: 'bmda-farewell',
  teaching: 'prime-teachers-reception',
  field: 'ceremony-speech',
  contact: 'welcome-flowers',
};

/** Where to crop each scene in a tall frame, so the person or the subject stays in view. */
const FOCUS: Record<string, string> = {
  'prime-ai-seminar': '30% 40%',
  'in-the-paddy': '66% 50%',
  'barind-flipchart': '90% 50%',
  'dtw-pump-house': '45% 50%',
  'barind-field-visit': '52% 50%',
  'pond-users-meeting': '35% 50%',
  'canal-bridge': '36% 50%',
  'renew-session': '57% 50%',
  'bmda-farewell': '48% 50%',
  'prime-teachers-reception': '62% 50%',
  'ceremony-speech': '68% 50%',
  'welcome-flowers': '56% 50%',
};

const idOf = (p: Photo) => p.src.replace(/^\/photos\//, '').replace(/\.jpg$/, '');

/** On phones and tablets each section shows its photograph inline instead of in the window. */
function InlinePlate({ plate, className = 'aspect-[4/3]', caption = true }: { plate: Plate; className?: string; caption?: boolean }) {
  return (
    <figure className="-mx-5 mb-10 sm:-mx-10 lg:hidden">
      <Image
        src={plate.src}
        alt={plate.alt}
        width={plate.width}
        height={plate.height}
        sizes="100vw"
        className={`${className} w-full object-cover`}
        style={{ objectPosition: plate.focus }}
      />
      {caption && (
        <figcaption className="px-5 pt-2 text-sm leading-snug text-[#55676c] sm:px-10">
          {plate.caption}
          {plate.place ? `. ${plate.place}` : ''}
        </figcaption>
      )}
    </figure>
  );
}

function Section({ id, plate, children, className = '' }: { id: string; plate?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} data-plate={plate} className={`scroll-mt-24 px-5 sm:px-10 xl:px-16 ${className}`}>
      <div className="max-w-[46rem]">{children}</div>
    </section>
  );
}

const h2 = 'text-[clamp(1.9rem,3vw,2.5rem)] font-medium leading-[1.1] tracking-[-0.025em]';
const h3 = 'text-[1.2rem] font-medium tracking-[-0.01em]';
const lead = 'mt-5 max-w-[58ch] text-[1.125rem] leading-[1.7] text-[#3d5057]';
const date = 'figures text-[0.92rem] text-[#55676c]';
const row = 'grid gap-1 border-b border-[#d7dcd9] py-4';
const link = 'underline decoration-[#b9c3c0] underline-offset-4 hover:decoration-[#1d5fa8]';

export default async function WindowPreview() {
  const [{ profile, portraits, ledger, rechargeSteps, citationsByYear }, pubs, career, gallery] = await Promise.all([
    getProfile(),
    getPublications(),
    getCareer(),
    getGallery(),
  ]);

  const pool = [portraits.formal, portraits.field, ...Object.values(landscapes), ...gallery.stories.flatMap((s) => s.photos)];
  const plates = new Map<string, Plate>();
  for (const p of pool) {
    const id = idOf(p);
    if (!plates.has(id)) plates.set(id, { ...p, id, focus: FOCUS[id] });
  }
  const scene = (key: string) => plates.get(SCENES[key])!;
  const sceneIds = [...new Set(Object.values(SCENES))].filter((id) => plates.has(id));

  const featured = pubs.items.filter((p) => p.featured);
  const byId = new Map(pubs.items.map((p) => [p.id, p]));
  const m = profile.metrics;
  const partialYear = citationsByYear[citationsByYear.length - 1]?.year ?? 2026;
  const firstYear = Math.min(...pubs.items.map((p) => p.year));

  const facts: [string, string][] = [
    ['Now', `${profile.currentRole.title}, ${profile.currentRole.org}, ${profile.currentRole.place}`],
    ['Before', 'Barind Multipurpose Development Authority, 1994 to 2025, from Assistant Engineer to Additional Chief Engineer'],
    ['Education', 'PhD and MSc in Civil Engineering, RUET; BSc in Agricultural Engineering, BAU'],
    ['Fellow', 'Institution of Engineers, Bangladesh. Member, International Water Resources Association'],
  ];

  return (
    <div style={page} className={`${geologica.variable} min-h-svh bg-[#f6f7f5] text-[#14292e] [color-scheme:light]`}>
      <PictureWindow initial={SCENES.intro}>
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          {/* The window: one large photograph that follows the reading */}
          <div className="hidden lg:block">
            <div className="sticky top-0 h-svh">
              <WindowPanel plates={[...plates.values()]} preload={sceneIds} />
            </div>
          </div>

          <div className="min-w-0">
            <header className="sticky top-0 z-40 border-b border-[#d7dcd9] bg-[#f6f7f5]/92 backdrop-blur">
              <div className="flex flex-col gap-1.5 px-5 pb-2 pt-3 sm:px-10 xl:px-16">
                <a href="#intro" className="shrink-0 text-[1.02rem] font-medium tracking-[-0.01em]">
                  Iquebal Hossain
                </a>
                <SectionNav items={SECTIONS} />
              </div>
            </header>

            <main>
              {/* Overview */}
              <Section id="intro" plate={SCENES.intro} className="pb-20 pt-12 lg:min-h-[calc(100svh-3.6rem)] lg:pb-24 lg:pt-[12vh]">
                <InlinePlate plate={scene('intro')} className="aspect-[5/4]" caption={false} />
                <p className="hero-fade text-[1rem] text-[#55676c]" style={{ '--i': 0 } as CSSProperties}>
                  {profile.currentRole.title}, Civil Engineering, Prime University
                </p>
                <h1
                  className="hero-fade mt-4 text-[clamp(2.9rem,6vw,5.6rem)] font-medium leading-[0.98] tracking-[-0.04em]"
                  style={{ ...display, '--i': 1 } as CSSProperties}
                >
                  Md. Iquebal Hossain
                </h1>
                <p
                  className="hero-fade mt-6 max-w-[24ch] text-[clamp(1.35rem,2.2vw,1.85rem)] leading-[1.25] tracking-[-0.015em] text-[#1d5fa8]"
                  style={{ '--i': 2 } as CSSProperties}
                >
                  {profile.title}.
                </p>

                <dl className="hero-fade mt-12 border-t border-[#d7dcd9]" style={{ '--i': 3 } as CSSProperties}>
                  {facts.map(([k, v]) => (
                    <div key={k} className={`${row} sm:grid-cols-[7.5rem_minmax(0,1fr)] sm:gap-6`}>
                      <dt className="text-[0.95rem] text-[#55676c]">{k}</dt>
                      <dd className="text-[1.06rem] leading-snug">{v}</dd>
                    </div>
                  ))}
                </dl>

                <div className="hero-fade mt-8 flex flex-wrap items-baseline gap-x-6 gap-y-3 text-[0.95rem]" style={{ '--i': 4 } as CSSProperties}>
                  {m && (
                    <p className="text-[#55676c]">
                      <span className="figures text-[#14292e]">{m.citations}</span> citations, h-index{' '}
                      <span className="figures text-[#14292e]">{m.hIndex}</span> on Google Scholar
                    </p>
                  )}
                  <ul className="flex flex-wrap gap-x-4 gap-y-1">
                    {profile.links.slice(0, 4).map((l) => (
                      <li key={l.href}>
                        <a href={l.href} target="_blank" rel="noreferrer" className={link}>
                          {l.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </Section>

              {/* About */}
              <Section id="about" plate={SCENES.about} className="border-t border-[#d7dcd9] py-20 lg:py-28">
                <InlinePlate plate={scene('about')} className="aspect-[3/2]" />
                <h2 className={h2} style={display}>
                  Thirty-one years in the Barind
                </h2>
                <div className="mt-6 space-y-5 text-[1.125rem] leading-[1.75] text-[#3d5057]">
                  {profile.summary.map((p, i) => (
                    <p key={i} className="max-w-[62ch]">
                      {p}
                    </p>
                  ))}
                </div>
                <ul className="mt-14 grid gap-x-10 gap-y-9 sm:grid-cols-2">
                  {ledger.map((l) => (
                    <li key={l.figure} className="border-t-2 border-[#14292e] pt-4">
                      <p className="figures text-[2.6rem] font-medium leading-none tracking-[-0.03em]" style={display}>
                        {l.figure}
                      </p>
                      <p className="mt-3 max-w-[30ch] leading-snug text-[#3d5057]">{l.text}</p>
                    </li>
                  ))}
                </ul>
              </Section>

              {/* Research: each step brings its own photograph into the window */}
              <section id="research" className="scroll-mt-24 border-t border-[#d7dcd9] px-5 pt-20 sm:px-10 lg:pt-28 xl:px-16">
                <div className="max-w-[46rem]" data-plate={SCENES.research}>
                  <InlinePlate plate={scene('research')} />
                  <h2 className={h2} style={display}>
                    Putting water back under the Barind
                  </h2>
                  <p className={lead}>
                    The Barind Tract grows rice on water pumped from below, and the water table has been falling for decades. His research asks
                    how to return monsoon water to that aquifer at a scale that matters. It runs in four steps.
                  </p>
                </div>
                <ol className="max-w-[46rem] pb-12 pt-6">
                  {rechargeSteps.map((s, i) => {
                    const ref = s.ref ? byId.get(s.ref) : undefined;
                    const key = `step${i + 1}`;
                    return (
                      <li key={s.title} data-plate={SCENES[key]} className="flex flex-col justify-center py-12 lg:min-h-[78svh] lg:py-16">
                        <InlinePlate plate={scene(key)} className="aspect-[3/2]" />
                        <p className="flex items-center gap-4 text-[0.95rem] text-[#55676c]">
                          <span className="figures grid size-8 place-items-center rounded-full border border-[#14292e] text-[0.9rem] text-[#14292e]">
                            {i + 1}
                          </span>
                          Step {i + 1} of {rechargeSteps.length}
                        </p>
                        <h3 className="mt-5 text-[1.75rem] font-medium leading-tight tracking-[-0.02em]" style={display}>
                          {s.title}
                        </h3>
                        <p className="mt-4 max-w-[58ch] text-[1.125rem] leading-[1.7] text-[#3d5057]">{s.body}</p>
                        {s.figure && (
                          <p className="mt-7 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                            <span className="figures text-[clamp(2.6rem,4.5vw,3.6rem)] font-medium leading-none tracking-[-0.035em] text-[#1d5fa8]" style={display}>
                              {s.figure}
                            </span>
                            <span className="max-w-[24ch] leading-snug text-[#55676c]">{s.figureLabel}</span>
                          </p>
                        )}
                        {ref && (
                          <p className="mt-6 max-w-[58ch] text-[0.92rem] leading-snug text-[#55676c] [overflow-wrap:anywhere]">
                            From{' '}
                            {ref.doi ? (
                              <a href={`https://doi.org/${ref.doi}`} target="_blank" rel="noreferrer" className={`text-[#14292e] ${link}`}>
                                {ref.title}
                              </a>
                            ) : (
                              <span className="text-[#14292e]">{ref.title}</span>
                            )}
                            , {ref.venue}, {ref.year}.
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </section>

              {/* Publications */}
              <Section id="publications" plate={SCENES.publications} className="border-t border-[#d7dcd9] py-20 lg:py-28">
                <InlinePlate plate={scene('publications')} />
                <h2 className={h2} style={display}>
                  Publications
                </h2>
                <p className={lead}>
                  {pubs.count} publications since {firstYear}: journal articles, book chapters, conference papers and technical reports. These{' '}
                  {featured.length} show the arc of the work, from modelling the aquifer to the treatment unit that lets canal water go back
                  underground.
                </p>
                <div className="mt-10 max-w-[30rem]">
                  <CitationChart data={citationsByYear} partialYear={partialYear} />
                </div>
                <ol className="mt-12 border-t border-[#d7dcd9]">
                  {featured.map((p) => (
                    <li key={p.id} className="grid gap-2 border-b border-[#d7dcd9] py-6 sm:grid-cols-[4.5rem_minmax(0,1fr)] sm:gap-6">
                      <span className="figures text-[0.95rem] text-[#55676c]">{p.year}</span>
                      <div>
                        <h3 className="text-[1.15rem] font-medium leading-snug tracking-[-0.01em] [overflow-wrap:anywhere]">
                          {p.doi ? (
                            <a href={`https://doi.org/${p.doi}`} target="_blank" rel="noreferrer" className="hover:text-[#1d5fa8]">
                              {p.title}
                            </a>
                          ) : (
                            p.title
                          )}
                        </h3>
                        <p className="mt-1 text-[0.95rem] text-[#55676c]">
                          {p.venue}
                          {typeof p.citations === 'number' && p.citations > 0 ? `. Cited by ${p.citations}` : ''}
                        </p>
                        {p.summary && <p className="mt-3 max-w-[60ch] leading-relaxed text-[#3d5057]">{p.summary}</p>}
                      </div>
                    </li>
                  ))}
                </ol>
                <details className="group mt-10">
                  <summary className="inline-flex h-11 cursor-pointer list-none items-center rounded-full border border-[#14292e] px-5 text-[0.98rem] transition-colors hover:bg-[#14292e] hover:text-white [&::-webkit-details-marker]:hidden">
                    <span className="group-open:hidden">Search all {pubs.count} publications</span>
                    <span className="hidden group-open:inline">Hide the full list</span>
                  </summary>
                  <div className="mt-8">
                    <PublicationExplorer initial={pubs.items} />
                  </div>
                </details>
              </Section>

              {/* Career */}
              <Section id="career" plate={SCENES.career} className="border-t border-[#d7dcd9] py-20 lg:py-28">
                <InlinePlate plate={scene('career')} className="aspect-[3/2]" />
                <h2 className={h2} style={display}>
                  Career
                </h2>
                <p className={lead}>From field offices in the Barind to the planning wing of BMDA, and now the head of a university department.</p>
                {[...career.academic, career.bmda].map((org) => (
                  <div key={org.name} className="mt-12">
                    <h3 className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b-2 border-[#14292e] pb-3">
                      <span className="text-[1.2rem] font-medium tracking-[-0.01em]">{org.name}</span>
                      <span className={date}>
                        {org.start} to {org.end}
                      </span>
                    </h3>
                    <ol>
                      {org.roles.map((r) => (
                        <li key={r.title + r.start} className={`${row} sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6`}>
                          <span className={date}>{r.start === r.end ? r.start : `${r.start} to ${r.end}`}</span>
                          <div>
                            <p className="font-medium leading-snug">
                              {r.title}
                              {r.unit ? <span className="font-normal text-[#55676c]">, {r.unit}</span> : null}
                            </p>
                            {r.points[0] && <p className="mt-1.5 max-w-[60ch] text-[0.98rem] leading-relaxed text-[#3d5057]">{r.points[0]}</p>}
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}

                <h3 className={`mt-16 ${h3}`}>Education</h3>
                <ol className="mt-4 border-t border-[#d7dcd9]">
                  {career.education.map((e) => (
                    <li key={e.degree} className={`${row} sm:grid-cols-[4.5rem_minmax(0,1fr)] sm:gap-6`}>
                      <span className={date}>{e.year}</span>
                      <div>
                        <p className="font-medium leading-snug">{e.degree}</p>
                        <p className="mt-1 text-[0.98rem] text-[#55676c]">{e.institution}</p>
                        {e.thesis && <p className="mt-1.5 max-w-[60ch] text-[0.98rem] leading-relaxed text-[#3d5057]">Thesis: {e.thesis}</p>}
                      </div>
                    </li>
                  ))}
                </ol>

                <details className="mt-10 border-y border-[#d7dcd9] py-4">
                  <summary className="cursor-pointer text-[1rem] font-medium">Groundwater modelling studies he supervised ({career.modellingStudies.length})</summary>
                  <ol className="mt-4 space-y-3 pb-2">
                    {career.modellingStudies.map((s) => (
                      <li key={s.title} className="grid gap-1 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-6">
                        <span className={date}>{s.years}</span>
                        <span className="leading-snug text-[#3d5057]">{s.title}</span>
                      </li>
                    ))}
                  </ol>
                </details>
              </Section>

              {/* Teaching and service */}
              <Section id="teaching" plate={SCENES.teaching} className="border-t border-[#d7dcd9] py-20 lg:py-28">
                <InlinePlate plate={scene('teaching')} className="aspect-[4/5]" />
                <h2 className={h2} style={display}>
                  Teaching and service
                </h2>
                <h3 className={`mt-10 ${h3}`}>Courses</h3>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {career.courses.map((c) => (
                    <li key={c} className="rounded-full border border-[#cdd4d1] px-3.5 py-1.5 text-[0.95rem] text-[#3d5057]">
                      {c}
                    </li>
                  ))}
                </ul>

                <h3 className={`mt-12 ${h3}`}>Supervision</h3>
                <ul className="mt-4 space-y-5">
                  {career.supervision.map((s) => (
                    <li key={s.title}>
                      <p className="font-medium leading-snug">{s.title}</p>
                      <p className="mt-1.5 max-w-[62ch] leading-relaxed text-[#3d5057]">{s.body}</p>
                    </li>
                  ))}
                </ul>

                <h3 className={`mt-12 ${h3}`}>Committees and panels</h3>
                <ul className="mt-4 border-t border-[#d7dcd9]">
                  {career.service.map((s) => (
                    <li key={s.role + s.body} className={`${row} sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6`}>
                      <span className={date}>{s.date}</span>
                      <p className="leading-snug">
                        <span className="font-medium">{s.role}.</span> <span className="text-[#3d5057]">{s.body}</span>
                      </p>
                    </li>
                  ))}
                  {career.memberships.map((ms) => (
                    <li key={ms.id} className={`${row} sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6`}>
                      <span className="text-[0.92rem] text-[#55676c]">Membership</span>
                      <p className="leading-snug">
                        <span className="font-medium">{ms.title},</span> <span className="text-[#3d5057]">{ms.body}</span>
                      </p>
                    </li>
                  ))}
                </ul>

                <details className="mt-10 border-y border-[#d7dcd9] py-4">
                  <summary className="cursor-pointer text-[1rem] font-medium">Professional training ({career.training.length} courses)</summary>
                  <ol className="mt-4 space-y-3 pb-2">
                    {career.training.map((t) => (
                      <li key={t.title + t.date} className="grid gap-1 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-6">
                        <span className={date}>{t.date}</span>
                        <span className="leading-snug">
                          {t.title}
                          <span className="text-[#55676c]">, {t.provider}</span>
                        </span>
                      </li>
                    ))}
                  </ol>
                </details>
              </Section>

              {/* Field archive: on large screens the thumbnails open in the window */}
              <Section id="field" plate={SCENES.field} className="border-t border-[#d7dcd9] py-20 lg:py-28">
                <InlinePlate plate={scene('field')} className="aspect-[4/5]" />
                <h2 className={h2} style={display}>
                  Field archive
                </h2>
                <p className={lead}>
                  Recharge sites, study tours, lecture halls and the people he has worked with.
                  <span className="hidden lg:inline"> Choose a photograph to see it large.</span>
                </p>
                {gallery.stories.map((story) => (
                  <div key={story.id} className="mt-14">
                    <h3 className="text-[1.3rem] font-medium leading-snug tracking-[-0.015em]">{story.title}</h3>
                    <p className="mt-3 max-w-[62ch] leading-relaxed text-[#3d5057]">{story.lede}</p>

                    <ul className="mt-6 hidden grid-cols-4 gap-2.5 lg:grid xl:grid-cols-5">
                      {story.photos.map((p) => (
                        <li key={p.src}>
                          <PlateButton plate={plates.get(idOf(p))!} />
                        </li>
                      ))}
                    </ul>

                    <ul className="-mx-5 mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 sm:-mx-10 sm:px-10 lg:hidden">
                      {story.photos.map((p) => (
                        <li key={p.src} className="w-[78%] shrink-0 snap-start sm:w-[55%]">
                          <figure>
                            <Image src={p.src} alt={p.alt} width={p.width} height={p.height} sizes="80vw" className="aspect-[4/3] w-full rounded-[3px] object-cover" />
                            <figcaption className="mt-2 text-sm leading-snug text-[#55676c]">{p.caption}</figcaption>
                          </figure>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </Section>

              {/* Contact */}
              <section
                id="contact"
                data-plate={SCENES.contact}
                style={band}
                className="on-deep scroll-mt-24 bg-deep px-5 py-20 text-deep-ink sm:px-10 lg:py-28 xl:px-16"
              >
                <div className="max-w-[46rem]">
                  <h2 className={h2} style={display}>
                    Write to him
                  </h2>
                  <p className="mt-5 max-w-[46ch] text-[1.125rem] leading-[1.7] text-deep-soft">
                    For research collaboration, student supervision, consulting on groundwater and irrigation, or a talk.
                  </p>
                  <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
                    {profile.emails.map((e) => (
                      <li key={e}>
                        <a href={`mailto:${e}`} className="underline decoration-white/30 underline-offset-4 hover:decoration-aqua">
                          {e}
                        </a>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-12">
                    <ContactForm />
                  </div>
                  <p className="mt-16 border-t border-white/15 pt-6 text-sm text-deep-soft">
                    Md. Iquebal Hossain, {profile.currentRole.org}, {profile.currentRole.place}. Preview E.
                  </p>
                </div>
              </section>
            </main>
          </div>
        </div>
      </PictureWindow>
    </div>
  );
}
