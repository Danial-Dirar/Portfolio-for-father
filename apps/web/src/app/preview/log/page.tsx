import Image from 'next/image';
import type { CSSProperties } from 'react';
import { getCareer, getGallery, getProfile, getPublications } from '@/lib/data';
import { BoreholeLog, BoreholeStrip, type Stratum } from '@/components/preview/BoreholeLog';
import { ResearchSteps } from '@/components/preview/ResearchSteps';
import { CitationChart } from '@/components/CitationChart';
import { ContactForm } from '@/components/ContactForm';

export const metadata = { title: 'Direction D: Monograph with a water table', robots: { index: false } };

/** One layer of the log per section, from topsoil down to the aquifer. */
const STRATA: Stratum[] = [
  { id: 'overview', label: 'Overview', layer: 'topsoil', fill: '#8c7356', mark: '#6b5640', pattern: 'dash' },
  { id: 'selected', label: 'Selected work', layer: 'silt', fill: '#ddd2bb', mark: '#b9a98a', pattern: 'dash' },
  { id: 'research', label: 'Research', layer: 'clay cap', fill: '#b8864a', mark: '#8a5d20', pattern: 'dash' },
  { id: 'career', label: 'Career', layer: 'sand', fill: '#ece2c6', mark: '#b29c6a', pattern: 'dots' },
  { id: 'archive', label: 'Field archive', layer: 'gravel', fill: '#d3cbb9', mark: '#857a63', pattern: 'dots' },
  { id: 'contact', label: 'Contact', layer: 'aquifer', fill: '#1a5fb4', mark: '#5f92d4', pattern: 'dash' },
];

const PLATES = ['pavelic-iwmi', 'utfi-recharge-site', 'canal-reexcavation', 'lorentz-solar', 'mutianyu-group', 'sau-students'];

// Tokens read by the shared chart, set to this page's paper and ink
const tokens = { '--rule': '#e3e6ea', '--text-soft': '#5d6873' } as CSSProperties;

export default async function LogPreview() {
  const [{ profile, portraits, rechargeSteps, citationsByYear }, pubs, career, gallery] = await Promise.all([
    getProfile(),
    getPublications(),
    getCareer(),
    getGallery(),
  ]);
  const featured = pubs.items.filter((p) => p.featured);
  const m = profile.metrics;
  const photos = gallery.stories.flatMap((s) => s.photos);
  const plates = PLATES.map((id) => photos.find((p) => p.src.endsWith(`/${id}.jpg`))).filter((p) => p !== undefined);
  const partialYear = citationsByYear[citationsByYear.length - 1]?.year ?? 2026;

  const facts: [string, string][] = [
    ['Now', `${profile.currentRole.title}, ${profile.currentRole.org}, ${profile.currentRole.place}`],
    ['Before', 'Barind Multipurpose Development Authority, 1994–2025, from Assistant Engineer to Additional Chief Engineer'],
    ['Education', 'PhD and MSc in Civil Engineering, RUET; BSc in Agricultural Engineering, BAU'],
    ['Fellow', 'Institution of Engineers, Bangladesh; member, International Water Resources Association'],
  ];

  return (
    <div style={tokens} className="min-h-svh bg-white font-serif text-[#16212b] [color-scheme:light]">
      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[17.5rem_minmax(0,1fr)]">
        {/* Sidebar: name, the borehole log, contact */}
        <aside className="sticky top-0 z-30 border-b border-[#e3e6ea] bg-white/95 backdrop-blur lg:flex lg:h-svh lg:flex-col lg:border-b-0 lg:border-r lg:bg-white lg:px-6 lg:py-10">
          <div className="px-4 pb-3 pt-4 sm:px-8 lg:px-0 lg:pb-0 lg:pt-0">
            <p className="text-lg leading-tight lg:text-xl">Md. Iquebal Hossain</p>
            <p className="mt-0.5 truncate font-sans text-sm leading-snug text-[#6a7480] lg:mt-1 lg:whitespace-normal">{profile.title}</p>
          </div>
          <div className="lg:hidden">
            <BoreholeStrip items={STRATA} />
          </div>
          <div className="mt-12 hidden min-h-0 flex-1 flex-col lg:flex">
            <BoreholeLog items={STRATA} />
          </div>
          <div className="mt-10 hidden font-sans text-sm text-[#6a7480] lg:block">
            <a href={`mailto:${profile.emails[0]}`} className="text-[#16212b] underline decoration-[#c9ced4] underline-offset-4 hover:decoration-[#1a5fb4]">
              {profile.emails[0]}
            </a>
            <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
              {profile.links.slice(0, 4).map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="hover:text-[#16212b]" target="_blank" rel="noreferrer">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <main>
          {/* Overview */}
          <section id="overview" className="px-4 sm:px-8 lg:px-16">
            <div className="grid max-w-[72rem] gap-12 py-14 lg:grid-cols-[minmax(0,1fr)_18rem] lg:py-24 xl:grid-cols-[minmax(0,1fr)_22rem]">
              <div>
                <h1 className="text-[clamp(2.8rem,6vw,5.4rem)] font-normal leading-[1.02] tracking-[-0.02em] [font-variation-settings:'opsz'_72]">
                  Md. Iquebal Hossain
                </h1>
                <p className="mt-5 max-w-[30ch] text-[clamp(1.3rem,2.1vw,1.7rem)] leading-snug text-[#3a4652]">{profile.title}.</p>
                <dl className="mt-12 divide-y divide-[#e3e6ea] border-y border-[#e3e6ea]">
                  {facts.map(([k, v]) => (
                    <div key={k} className="grid gap-1 py-4 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-6">
                      <dt className="font-sans text-sm text-[#6a7480]">{k}</dt>
                      <dd className="text-lg leading-snug">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <figure className="lg:pt-3">
                <Image
                  src={portraits.formal.src}
                  alt={portraits.formal.alt}
                  width={portraits.formal.width}
                  height={portraits.formal.height}
                  preload
                  quality={85}
                  sizes="(min-width: 1280px) 352px, (min-width: 1024px) 288px, 60vw"
                  className="aspect-[4/5] w-[min(60vw,22rem)] object-cover object-top lg:w-full"
                />
                {m && (
                  <figcaption className="mt-4 font-sans text-sm leading-relaxed text-[#6a7480]">
                    <span className="text-[#16212b]">{m.citations}</span> citations, h-index <span className="text-[#16212b]">{m.hIndex}</span>, i10-index{' '}
                    <span className="text-[#16212b]">{m.i10Index}</span> on Google Scholar, {m.asOf}.
                  </figcaption>
                )}
              </figure>
            </div>
            <div className="grid max-w-[72rem] gap-6 pb-16 text-lg leading-[1.75] text-[#3a4652] md:grid-cols-2 md:gap-10">
              {profile.summary.map((p, i) => (
                <p key={i} className="max-w-[60ch]">
                  {p}
                </p>
              ))}
            </div>
          </section>

          {/* Selected work */}
          <section id="selected" className="px-4 sm:px-8 lg:px-16">
            <div className="max-w-[72rem] border-t border-[#16212b] py-16">
              <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-end">
                <div>
                  <h2 className="text-3xl">Selected work</h2>
                  <p className="mt-4 max-w-[52ch] text-lg leading-relaxed text-[#3a4652]">
                    Seven of his {pubs.count} publications, chosen to show the arc of the work: from modelling the aquifer to building the
                    treatment unit that lets canal water go back underground.
                  </p>
                </div>
                <CitationChart data={citationsByYear} partialYear={partialYear} />
              </div>
              <ol className="mt-10 divide-y divide-[#e3e6ea] border-t border-[#e3e6ea]">
                {featured.map((p) => (
                  <li key={p.id} className="grid gap-2 py-6 md:grid-cols-[5rem_minmax(0,1fr)] md:gap-8">
                    <span className="figures font-sans text-sm text-[#6a7480]">{p.year}</span>
                    <div>
                      <h3 className="text-xl leading-snug">
                        {p.doi ? (
                          <a href={`https://doi.org/${p.doi}`} target="_blank" rel="noreferrer" className="hover:text-[#1a5fb4]">
                            {p.title}
                          </a>
                        ) : (
                          p.title
                        )}
                      </h3>
                      <p className="mt-1 font-sans text-sm text-[#6a7480]">
                        <span className="italic">{p.venue}</span>
                        {typeof p.citations === 'number' && p.citations > 0 ? `. Cited by ${p.citations}` : ''}
                      </p>
                      {p.summary && <p className="mt-3 max-w-[64ch] text-base leading-relaxed text-[#3a4652]">{p.summary}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* Research */}
          <section id="research" className="px-4 sm:px-8 lg:px-16">
            <div className="max-w-[72rem] border-t border-[#16212b] py-16">
              <h2 className="text-3xl">Putting water back under the Barind</h2>
              <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-[#3a4652]">
                The Barind Tract grows rice on water pumped from below, and the water table has been falling for decades. His research asks how
                to return monsoon water to that aquifer at a scale that matters.
              </p>
              <ResearchSteps steps={rechargeSteps} />
            </div>
          </section>

          {/* Career */}
          <section id="career" className="px-4 sm:px-8 lg:px-16">
            <div className="max-w-[72rem] border-t border-[#16212b] py-16">
              <h2 className="text-3xl">Career</h2>
              {[...career.academic, career.bmda].map((org) => (
                <div key={org.name} className="mt-10">
                  <h3 className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-[#e3e6ea] pb-3 text-xl">
                    <span>{org.name}</span>
                    <span className="figures font-sans text-sm text-[#6a7480]">
                      {org.start} – {org.end}
                    </span>
                  </h3>
                  <ol className="divide-y divide-[#e3e6ea]">
                    {org.roles.map((r) => (
                      <li key={r.title + r.start} className="grid gap-1 py-4 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-8">
                        <span className="figures font-sans text-sm text-[#6a7480]">
                          {r.start} – {r.end}
                        </span>
                        <span className="text-lg leading-snug">
                          {r.title}
                          {r.unit ? <span className="text-[#6a7480]">, {r.unit}</span> : null}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </section>

          {/* Field archive */}
          <section id="archive" className="px-4 sm:px-8 lg:px-16">
            <div className="max-w-[72rem] border-t border-[#16212b] py-16">
              <h2 className="text-3xl">Field archive</h2>
              <p className="mt-4 max-w-[56ch] text-lg leading-relaxed text-[#3a4652]">
                Recharge sites, research visits and the people he has worked with, from Rajshahi to Hyderabad and Beijing.
              </p>
              <div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
                {plates.map((p, i) => (
                  <figure key={p.src}>
                    <Image
                      src={p.src}
                      alt={p.alt}
                      width={p.width}
                      height={p.height}
                      sizes="(min-width: 1280px) 340px, (min-width: 640px) 45vw, 100vw"
                      className="aspect-[4/3] w-full object-cover"
                    />
                    <figcaption className="mt-3 font-sans text-sm leading-snug text-[#5d6873]">
                      <span className="text-[#16212b]">Plate {i + 1}.</span> {p.caption}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>

          {/* Contact: the aquifer at the bottom of the log */}
          <section id="contact" className="on-deep relative bg-deep px-4 text-deep-ink sm:px-8 lg:px-16">
            <div aria-hidden="true" className="absolute inset-x-0 top-0 border-t-2 border-dashed border-aqua/70" />
            <div className="grid max-w-[72rem] gap-12 py-20 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] lg:gap-16">
              <div>
                <h2 className="text-3xl">Write to him</h2>
                <p className="mt-4 max-w-[40ch] text-lg leading-relaxed text-deep-soft">
                  For research collaboration, student supervision, consulting on groundwater and irrigation, or talks.
                </p>
                <ul className="mt-8 space-y-2 font-sans text-base">
                  {profile.emails.map((e) => (
                    <li key={e}>
                      <a href={`mailto:${e}`} className="underline decoration-white/30 underline-offset-4 hover:decoration-aqua">
                        {e}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <ContactForm />
            </div>
            <p className="max-w-[72rem] border-t border-white/10 py-6 font-sans text-sm text-deep-soft">
              Preview D. The full publication list and teaching would follow in this style.
            </p>
          </section>
        </main>
      </div>
    </div>
  );
}
