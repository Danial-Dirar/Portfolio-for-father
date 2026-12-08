import Image from 'next/image';
import type { CSSProperties, ReactNode } from 'react';
import type { Organisation, PagePhoto } from '@iqh/content';
import { SmoothScroll } from '@/components/SmoothScroll';
import { getCareer, getGallery, getProfile, getPublications } from '@/lib/data';
import { NavBar } from '@/components/NavBar';
import { ResearchTabs } from '@/components/ResearchTabs';
import { PhotoGallery } from '@/components/PhotoGallery';
import { ProfileLinks } from '@/components/ProfileLinks';
import { CareerSteps, KeyFigures, UnitDots, YearBars, YearBlocks, type Figure } from '@/components/KeyFigures';
import { CitationChart } from '@/components/CitationChart';
import { CopyText } from '@/components/CopyText';
import Link from 'next/link';
import { PublicationExplorer } from '@/components/PublicationExplorer';

const NAV = [
  { id: 'about', label: 'About' },
  { id: 'research', label: 'Research' },
  { id: 'experience', label: 'Experience' },
  { id: 'publications', label: 'Publications' },
  { id: 'teaching', label: 'Teaching' },
  { id: 'gallery', label: 'Photos' },
];

const wrap = 'mx-auto max-w-6xl px-5 sm:px-8';
const h2 = 'font-serif text-[clamp(2rem,3.4vw,2.8rem)] font-semibold leading-[1.1] tracking-[-0.015em]';
const lead = 'mt-4 max-w-[62ch] text-[1.1rem] leading-[1.7] text-[#556270]';

function Heading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div>
      <h2 className={h2}>{title}</h2>
      {children && <p className={lead}>{children}</p>}
    </div>
  );
}

function Shot({ photo, className, sizes }: { photo: PagePhoto; className?: string; sizes: string }) {
  return (
    <figure className={className}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#e8eeeb]">
        <Image src={photo.src} alt={photo.alt} fill sizes={sizes} className="object-cover" style={{ objectPosition: photo.focus }} />
      </div>
      <figcaption className="mt-2.5 text-[0.92rem] leading-snug text-[#556270]">
        {photo.caption}
        {photo.place ? <span className="text-[#8a96a3]">. {photo.place}</span> : null}
      </figcaption>
    </figure>
  );
}

/** One organisation on the timeline, with its roles. */
function TimelineEntry({ org, highlight }: { org: Organisation; highlight?: boolean }) {
  return (
    <li className="relative pb-12 pl-10 last:pb-0 sm:pl-14">
      <span
        aria-hidden="true"
        className={`absolute left-0 top-1.5 grid size-[1.375rem] place-items-center rounded-full border-2 bg-white ${highlight ? 'border-[#0a6b4c]' : 'border-[#9fb0a9]'}`}
      >
        {highlight && <span className="size-2 rounded-full bg-[#0a6b4c]" />}
      </span>
      <p className="text-[0.95rem] font-medium text-[#0a6b4c]">
        {org.start} to {org.end}
      </p>
      <h3 className="mt-1 font-serif text-[1.45rem] font-semibold leading-snug">{org.name}</h3>
      {org.place && <p className="text-[0.95rem] text-[#556270]">{org.place}</p>}
      <ol className="mt-4 grid gap-3">
        {org.roles.map((r) => (
          <li key={r.title + r.start} className="rounded-xl border border-[#dfe5e2] bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <p className="font-semibold leading-snug">
                {r.title}
                {r.unit ? <span className="font-normal text-[#556270]">, {r.unit}</span> : null}
              </p>
              <p className="text-[0.88rem] text-[#6b7785]">{r.start === r.end ? r.start : `${r.start} to ${r.end}`}</p>
            </div>
            {r.points[0] && <p className="mt-2 text-[0.98rem] leading-relaxed text-[#3c4a59]">{r.points[0]}</p>}
          </li>
        ))}
      </ol>
    </li>
  );
}

export default async function Home() {
  const [{ profile, ledger, rechargeSteps, citationsByYear, portraits }, pubs, career, gallery] = await Promise.all([
    getProfile(),
    getPublications(),
    getCareer(),
    getGallery(),
  ]);

  const pp = gallery.pagePhotos;
  const featured = pubs.items.filter((p) => p.featured);
  const refs = Object.fromEntries(pubs.items.map((p) => [p.id, { title: p.title, doi: p.doi, venue: p.venue, year: p.year }]));
  const m = profile.metrics;
  const partialYear = citationsByYear[citationsByYear.length - 1]?.year ?? 2026;

  const yearOf = (date: string) => {
    const year = Number(date.slice(-4));
    return Number.isFinite(year) ? year : partialYear;
  };
  const bmdaStart = yearOf(career.bmda.start);
  const bmdaEnd = yearOf(career.bmda.end);
  const wells = Number((ledger[1]?.figure ?? '').replace(/\D/g, '')) || 0;
  const pubYears = pubs.items.map((p) => p.year);
  const figures: Figure[] = [
    {
      figure: ledger[0]?.figure ?? '31 years',
      text: ledger[0]?.text ?? '',
      drawing: <CareerSteps start={bmdaStart} end={bmdaEnd} posts={career.bmda.roles.map((r) => ({ title: r.title, year: yearOf(r.start) }))} />,
      scale: [String(bmdaStart), String(bmdaEnd)],
    },
    {
      figure: wells.toLocaleString('en'),
      text: ledger[1]?.text ?? '',
      drawing: <UnitDots total={wells} per={50} />,
      scale: ['One dot for every 50 wells'],
    },
    {
      figure: String(pubs.count),
      text: 'publications, from journal articles to technical reports',
      drawing: <YearBlocks years={pubYears} />,
      scale: [String(Math.min(...pubYears)), String(Math.max(...pubYears))],
    },
    {
      figure: String(m?.citations ?? ''),
      text: `citations on Google Scholar, h‑index ${m?.hIndex ?? ''}`,
      drawing: <YearBars data={citationsByYear} partialYear={partialYear} />,
      scale: [String(citationsByYear[0]?.year ?? ''), `${partialYear} so far`],
    },
  ];

  const siteUrl = process.env.SITE_URL ?? 'http://localhost:3000';
  const personJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    honorificSuffix: profile.honorific || undefined,
    jobTitle: `${profile.currentRole.title}, ${profile.currentRole.org.split(',')[0]}`,
    worksFor: { '@type': 'CollegeOrUniversity', name: profile.currentRole.org.split(',').at(-1)?.trim(), address: `${profile.currentRole.place}, Bangladesh` },
    alumniOf: [...new Set(career.education.map((e) => e.institution.split(',')[0]!.replace(/\s*\(.*\)$/, '')))].map((name) => ({ '@type': 'CollegeOrUniversity', name })),
    knowsAbout: profile.interests,
    sameAs: profile.links.map((l) => l.href).filter((href) => href.startsWith('http')),
    image: new URL(portraits.formal.src, siteUrl).href,
  };

  return (
    <SmoothScroll>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, '\\u003c') }} />
      <NavBar name={profile.shortName} items={NAV} />

      <main id="main">
        {/* Hero */}
        <section className={`${wrap} grid items-center gap-12 pb-16 pt-12 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:gap-10 md:pb-24 md:pt-20 lg:gap-16`}>
          <div>
            <h1
              className="hero-fade font-serif text-[clamp(2.7rem,5.6vw,4.6rem)] font-semibold leading-[1.02] tracking-[-0.025em]"
              style={{ '--i': 0 } as CSSProperties}
            >
              {profile.name}
              {profile.honorific ? `, ${profile.honorific}` : null}
            </h1>
            <ul className="hero-fade mt-5 flex flex-col items-start gap-2" style={{ '--i': 1 } as CSSProperties}>
              {profile.positions.map((p) => (
                <li
                  key={p.org}
                  className={`inline-flex items-baseline gap-2 rounded-[1.25rem] px-3.5 py-1.5 text-[0.9rem] font-medium leading-snug ${
                    p.current ? 'bg-recharge-soft text-accent' : 'bg-surface-2 text-[#3c4a59]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`size-1.5 shrink-0 -translate-y-px rounded-full ${p.current ? 'bg-accent' : 'border border-[#8a96a3]'}`}
                  />
                  <span>
                    {p.role},{' '}
                    <a
                      href={p.href}
                      target="_blank"
                      rel="noreferrer"
                      title={p.orgFull}
                      className="font-semibold underline decoration-current/35 underline-offset-[3px] transition-colors hover:decoration-current"
                    >
                      {p.org}
                      <span className="sr-only">
                        {p.orgFull ? ` (${p.orgFull})` : ''}, opens in a new tab
                      </span>
                    </a>
                  </span>
                </li>
              ))}
            </ul>
            <p className="hero-fade mt-5 text-[clamp(1.2rem,2vw,1.5rem)] font-medium leading-snug text-[#0a6b4c]" style={{ '--i': 2 } as CSSProperties}>
              {profile.title}
            </p>
            <p className="hero-fade mt-5 max-w-[52ch] text-[1.1rem] leading-[1.7] text-[#556270]" style={{ '--i': 3 } as CSSProperties}>
              {profile.headline}
            </p>
            <div className="hero-fade mt-8 flex flex-wrap gap-3" style={{ '--i': 4 } as CSSProperties}>
              <a href="#contact" className="inline-flex h-12 items-center rounded-full bg-[#0a6b4c] px-6 font-medium text-white transition-colors hover:bg-[#085a40]">
                Get in touch
              </a>
              <Link
                href="/cv"
                className="inline-flex h-12 items-center rounded-full border border-[#13243a] px-6 font-medium transition-colors hover:bg-[#13243a] hover:text-white"
              >
                View CV
              </Link>
              <a
                href="#publications"
                className="inline-flex h-12 items-center rounded-full border border-[#13243a] px-6 font-medium transition-colors hover:bg-[#13243a] hover:text-white"
              >
                See publications
              </a>
            </div>
            <div className="hero-fade mt-8" style={{ '--i': 5 } as CSSProperties}>
              <ProfileLinks links={profile.links.filter((l) => l.kind !== 'other')} />
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[30rem] pb-10 md:pb-14">
            <div className="hero-photo relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-[#e8eeeb]">
              <Image
                src={pp.hero.src}
                alt={pp.hero.alt}
                fill
                preload
                quality={85}
                sizes="(min-width: 768px) 480px, 90vw"
                className="object-cover"
                style={{ objectPosition: pp.hero.focus }}
              />
            </div>
            <figure className="hero-card absolute -left-4 bottom-0 w-[58%] rounded-2xl bg-white p-2 shadow-[0_18px_40px_-12px_rgba(19,36,58,0.35)] sm:-left-10">
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl">
                <Image src={pp.heroInset.src} alt={pp.heroInset.alt} fill sizes="280px" className="object-cover" style={{ objectPosition: pp.heroInset.focus }} />
              </div>
              <figcaption className="px-1.5 pb-1 pt-2 text-[0.85rem] leading-snug text-[#556270]">{pp.heroInset.caption}</figcaption>
            </figure>
          </div>
        </section>

        {/* Key figures */}
        <section aria-label="Key figures" className="border-y border-rule">
          <div className={`${wrap} py-12 md:py-14`}>
            <KeyFigures items={figures} />
          </div>
        </section>

        {/* About */}
        <section id="about" className={`${wrap} scroll-mt-20 py-20 md:py-28`}>
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-16">
            <div>
              <Heading title="About" />
              <div className="mt-6 space-y-5 text-[1.1rem] leading-[1.75] text-[#3c4a59]">
                {profile.summary.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </div>
            <div className="grid content-start gap-5">
              <div className="rounded-2xl border border-[#dfe5e2] p-6">
                <h3 className="font-serif text-[1.3rem] font-semibold">Areas of work</h3>
                <ul className="mt-4 grid gap-2.5">
                  {profile.interests.map((i) => (
                    <li key={i} className="flex gap-3 leading-snug">
                      <span aria-hidden="true" className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-[#0a6b4c]" />
                      {i}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-[#dfe5e2] p-6">
                <h3 className="font-serif text-[1.3rem] font-semibold">Education</h3>
                <ol className="mt-4 grid gap-4">
                  {career.education.map((e) => (
                    <li key={e.degree}>
                      <p className="font-semibold leading-snug">{e.degree}</p>
                      <p className="text-[0.95rem] text-[#556270]">
                        {e.institution}, {e.year}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>

          <div className="mt-16 grid gap-6 sm:grid-cols-3">
            <Shot photo={pp.research1} sizes="(min-width: 640px) 360px, 100vw" />
            <Shot photo={pp.research2} sizes="(min-width: 640px) 360px, 100vw" />
            <Shot photo={pp.research3} sizes="(min-width: 640px) 360px, 100vw" />
          </div>
        </section>

        {/* Research */}
        <section id="research" className="scroll-mt-16 bg-[#13243a] py-20 text-white md:py-28">
          <div className={wrap}>
            <h2 className={h2}>Putting water back under the Barind</h2>
            <p className="mt-4 max-w-[62ch] text-[1.1rem] leading-[1.7] text-[#c3cfdb]">
              The Barind Tract grows rice on water pumped from below, and the water table has been falling for decades. His research on managed
              aquifer recharge asks how to return monsoon water to that aquifer at a scale that matters. Choose a step.
            </p>
            <ResearchTabs steps={rechargeSteps} refs={refs} />
          </div>
        </section>

        {/* Experience */}
        <section id="experience" className={`${wrap} scroll-mt-20 py-20 md:py-28`}>
          <Heading title="Experience">Thirty-one years in government engineering, and now the head of a university department.</Heading>
          <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
            <ol className="timeline relative">
              <span aria-hidden="true" className="absolute bottom-2 left-[0.625rem] top-3 w-0.5 bg-[#dfe5e2]">
                <span className="timeline-fill absolute inset-0 origin-top bg-[#0a6b4c]" />
              </span>
              {career.academic.map((org, i) => (
                <TimelineEntry key={org.name} org={org} highlight={i === 0} />
              ))}
              <TimelineEntry org={career.bmda} />
              <TimelineEntry org={career.earlyCareer} />
            </ol>
            <aside className="grid content-start gap-5 lg:sticky lg:top-24 lg:self-start">
              <Shot photo={pp.career} sizes="320px" />
              <div className="rounded-2xl bg-[#f3f6f4] p-6">
                <h3 className="font-serif text-[1.2rem] font-semibold">Groundwater models he supervised</h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-[#556270]">
                  {career.modellingStudies.length} regional studies with the Institute of Water Modelling, {career.modellingStudies[0]?.years.slice(0, 4)} to{' '}
                  {career.modellingStudies[career.modellingStudies.length - 1]?.years.slice(-4)}.
                </p>
                <details className="mt-3">
                  <summary className="cursor-pointer text-[0.95rem] font-medium text-[#0a6b4c]">Show the studies</summary>
                  <ol className="mt-3 grid gap-2.5 text-[0.92rem] leading-snug text-[#3c4a59]">
                    {career.modellingStudies.map((s) => (
                      <li key={s.title}>
                        {s.title} <span className="text-[#8a96a3]">({s.years})</span>
                      </li>
                    ))}
                  </ol>
                </details>
              </div>
            </aside>
          </div>
        </section>

        {/* Publications */}
        <section id="publications" className="scroll-mt-16 border-t border-[#dfe5e2] bg-[#f3f6f4] py-20 md:py-28">
          <div className={wrap}>
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-end">
              <Heading title="Publications">
                {pubs.count} publications on groundwater, irrigation and recharge. A selection is below; the full list can be searched.
              </Heading>
              <div className="rounded-2xl bg-white p-5">
                <CitationChart data={citationsByYear} partialYear={partialYear} />
              </div>
            </div>

            <ul className="mt-12 grid gap-5 md:grid-cols-2">
              {featured.map((p) => (
                <li key={p.id} className="flex flex-col rounded-2xl border border-[#dfe5e2] bg-white p-6 transition-shadow hover:shadow-[0_12px_30px_-14px_rgba(19,36,58,0.3)]">
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.9rem] text-[#556270]">
                    <span className="rounded-full bg-[#e5f2ec] px-2.5 py-0.5 font-medium text-[#0a6b4c]">{p.year}</span>
                    {typeof p.citations === 'number' && p.citations > 0 && <span>Cited by {p.citations}</span>}
                  </p>
                  <h3 className="mt-3 font-serif text-[1.25rem] font-semibold leading-snug [overflow-wrap:anywhere]">{p.title}</h3>
                  <p className="mt-1.5 text-[0.95rem] italic text-[#556270]">{p.venue}</p>
                  {p.summary && <p className="mt-3 leading-relaxed text-[#3c4a59]">{p.summary}</p>}
                  {p.doi && (
                    <a
                      href={`https://doi.org/${p.doi}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-auto inline-flex w-fit pt-5 font-medium text-[#0a6b4c] underline decoration-[#0a6b4c]/30 underline-offset-4 hover:decoration-[#0a6b4c]"
                    >
                      Read the paper<span className="sr-only">: {p.title}</span>
                    </a>
                  )}
                </li>
              ))}
            </ul>

            <details className="group mt-10 rounded-2xl border border-[#dfe5e2] bg-white">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-6 [&::-webkit-details-marker]:hidden">
                <span className="font-serif text-[1.3rem] font-semibold">Search all {pubs.count} publications</span>
                <span aria-hidden="true" className="grid size-9 place-items-center rounded-full border border-[#cfd8d4] text-xl leading-none transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <div className="px-6 pb-6">
                <PublicationExplorer initial={pubs.items} />
              </div>
            </details>
          </div>
        </section>

        {/* Teaching and service */}
        <section id="teaching" className={`${wrap} scroll-mt-20 py-20 md:py-28`}>
          <Heading title="Teaching and service">He teaches undergraduate civil engineering, supervises research on groundwater and sits on national committees.</Heading>
          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            <div className="rounded-2xl border border-[#dfe5e2] p-6">
              <h3 className="font-serif text-[1.3rem] font-semibold">Courses</h3>
              <ul className="mt-4 grid gap-2.5">
                {career.courses.map((c) => (
                  <li key={c} className="flex gap-3 leading-snug">
                    <span aria-hidden="true" className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-[#0a6b4c]" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-[#dfe5e2] p-6">
              <h3 className="font-serif text-[1.3rem] font-semibold">Supervision</h3>
              <ul className="mt-4 grid gap-5">
                {career.supervision.map((s) => (
                  <li key={s.title}>
                    <p className="font-semibold leading-snug">{s.title}</p>
                    <p className="mt-1.5 text-[0.97rem] leading-relaxed text-[#3c4a59]">{s.body}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-[#dfe5e2] p-6">
              <h3 className="font-serif text-[1.3rem] font-semibold">Committees and memberships</h3>
              <ul className="mt-4 grid gap-4">
                {career.service.map((s) => (
                  <li key={s.role + s.body}>
                    <p className="font-semibold leading-snug">{s.role}</p>
                    <p className="mt-1 text-[0.95rem] leading-relaxed text-[#3c4a59]">{s.body}</p>
                    <p className="mt-0.5 text-[0.88rem] text-[#6b7785]">{s.date}</p>
                  </li>
                ))}
                {career.memberships.map((ms) => (
                  <li key={ms.id}>
                    <p className="font-semibold leading-snug">{ms.title}</p>
                    <p className="mt-1 text-[0.95rem] leading-relaxed text-[#3c4a59]">{ms.body}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <details className="mt-5 rounded-2xl border border-[#dfe5e2] p-6">
            <summary className="cursor-pointer font-serif text-[1.2rem] font-semibold">Professional training ({career.training.length} courses)</summary>
            <ol className="mt-4 grid gap-3 md:grid-cols-2 md:gap-x-10">
              {career.training.map((t) => (
                <li key={t.title + t.date} className="leading-snug">
                  {t.title}
                  <span className="block text-[0.92rem] text-[#6b7785]">
                    {t.provider}, {t.date}
                  </span>
                </li>
              ))}
            </ol>
          </details>
        </section>

        {/* Photos */}
        <section id="gallery" className="scroll-mt-16 border-t border-[#dfe5e2] bg-[#f3f6f4] py-20 md:py-28">
          <div className={wrap}>
            <Heading title="Photos" />
            <PhotoGallery stories={gallery.stories} />
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className={`${wrap} scroll-mt-20 py-20 md:py-28`}>
          <div className="on-deep grid gap-10 overflow-hidden rounded-[1.75rem] bg-deep p-7 text-deep-ink sm:p-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] lg:gap-14 lg:p-14">
            <div>
              <h2 className={h2}>Get in touch</h2>
              <p className="mt-4 max-w-[44ch] text-[1.1rem] leading-[1.7] text-deep-soft">
                {profile.contactNote ?? 'For research collaboration, student supervision, consulting on groundwater and irrigation, or an invitation to speak.'}
              </p>
              <div className="mt-8">
                <p className="text-[0.95rem] text-deep-soft">Office</p>
                <p className="mt-1 text-[1.05rem] leading-relaxed">
                  {profile.currentRole.title}
                  <br />
                  {profile.currentRole.org}, {profile.currentRole.place}
                </p>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/cv" className="inline-flex h-12 items-center rounded-full bg-white px-6 font-medium text-deep transition-colors hover:bg-[#e5f2ec]">
                  View CV
                </Link>
                <a
                  href="/cv/pdf"
                  download
                  className="inline-flex h-12 items-center rounded-full border border-white/40 px-6 font-medium transition-colors hover:border-white hover:bg-white/10"
                >
                  Download CV (PDF)
                </a>
              </div>
            </div>

            <dl className="grid content-start gap-3">
              {profile.emails.map((e, i) => (
                <div key={e} className="rounded-2xl bg-white/[0.07] p-5 ring-1 ring-white/10">
                  <dt className="text-[0.95rem] text-deep-soft">{i === 0 ? 'Email' : 'Other email'}</dt>
                  <dd className="mt-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
                    <a href={`mailto:${e}`} className="min-w-0 text-[1.1rem] font-medium [overflow-wrap:anywhere] underline decoration-white/30 underline-offset-4 hover:decoration-white">
                      {e}
                    </a>
                    <CopyText
                      value={e}
                      label="Copy email address"
                      className="inline-flex h-9 shrink-0 items-center rounded-full border border-white/30 px-4 text-[0.92rem] transition-colors hover:border-white hover:bg-white/10"
                    />
                  </dd>
                </div>
              ))}
              {profile.phone && (
                <div className="rounded-2xl bg-white/[0.07] p-5 ring-1 ring-white/10">
                  <dt className="text-[0.95rem] text-deep-soft">Phone</dt>
                  <dd className="mt-1">
                    <a href={`tel:${profile.phone.replace(/[^\d+]/g, '')}`} className="text-[1.1rem] font-medium tabular underline decoration-white/30 underline-offset-4 hover:decoration-white">
                      {profile.phone}
                    </a>
                  </dd>
                </div>
              )}
              {profile.links.some((l) => l.kind !== 'email') && (
                <div className="rounded-2xl bg-white/[0.07] p-5 ring-1 ring-white/10">
                  <dt className="text-[0.95rem] text-deep-soft">Research profiles</dt>
                  <dd className="mt-2">
                    <ul className="flex flex-wrap gap-2">
                      {profile.links
                        .filter((l) => l.kind !== 'email')
                        .map((l) => (
                          <li key={l.href}>
                            <a
                              href={l.href}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex h-9 items-center rounded-full border border-white/25 px-4 text-[0.92rem] transition-colors hover:border-white hover:bg-white/10"
                            >
                              {l.label}
                              <span className="sr-only">, opens in a new tab</span>
                            </a>
                          </li>
                        ))}
                    </ul>
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#dfe5e2]">
        <div className={`${wrap} flex flex-col gap-3 py-8 text-[0.92rem] text-[#556270] sm:flex-row sm:items-center sm:justify-between`}>
          <p>© {partialYear} {profile.name}</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            {profile.links.map((l) => (
              <li key={l.href}>
                <a href={l.href} target="_blank" rel="noreferrer" className="hover:text-[#0a6b4c]">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </footer>
    </SmoothScroll>
  );
}
