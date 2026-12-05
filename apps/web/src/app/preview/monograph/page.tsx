import Image from 'next/image';
import { getCareer, getProfile, getPublications } from '@/lib/data';
import { MonographNav } from '@/components/preview/MonographNav';

export const metadata = { title: 'Direction B: Monograph', robots: { index: false } };

const TOC = [
  { id: 'overview', label: 'Overview' },
  { id: 'selected', label: 'Selected work' },
  { id: 'research', label: 'Research' },
  { id: 'career', label: 'Career' },
  { id: 'archive', label: 'Field archive' },
  { id: 'contact', label: 'Contact' },
];

export default async function Monograph() {
  const [{ profile, portraits, rechargeSteps }, pubs, career] = await Promise.all([getProfile(), getPublications(), getCareer()]);
  const featured = pubs.items.filter((p) => p.featured);
  const m = profile.metrics;

  const facts: [string, string][] = [
    ['Now', `${profile.currentRole.title}, ${profile.currentRole.org}, ${profile.currentRole.place}`],
    ['Before', 'Barind Multipurpose Development Authority, 1994–2025, from Assistant Engineer to Additional Chief Engineer'],
    ['Education', 'PhD and MSc in Civil Engineering, RUET; BSc in Agricultural Engineering, BAU'],
    ['Fellow', 'Institution of Engineers, Bangladesh; member, International Water Resources Association'],
  ];

  return (
    <div className="min-h-svh bg-white font-serif text-[#16212b] [color-scheme:light]">
      <div className="mx-auto grid max-w-[1400px] lg:grid-cols-[17rem_minmax(0,1fr)]">
        {/* Sidebar */}
        <aside className="border-b border-[#e3e6ea] px-4 py-5 sm:px-8 lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col lg:justify-between lg:border-b-0 lg:border-r lg:py-10">
          <div>
            <p className="text-xl leading-tight">Md. Iquebal Hossain</p>
            <p className="mt-1 font-sans text-sm text-[#6a7480]">Groundwater and managed aquifer recharge</p>
            <div className="mt-10 hidden font-sans text-sm lg:block">
              <MonographNav items={TOC} />
            </div>
          </div>
          <div className="hidden font-sans text-sm text-[#6a7480] lg:block">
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

        <main className="px-4 sm:px-8 lg:px-16">
          {/* Cover */}
          <section id="overview" className="grid gap-12 py-16 lg:grid-cols-[minmax(0,1fr)_18rem] lg:py-24 xl:grid-cols-[minmax(0,1fr)_22rem]">
            <div>
              <h1 className="text-[clamp(2.8rem,6vw,5.4rem)] font-normal leading-[1.02] tracking-[-0.02em] [font-variation-settings:'opsz'_72]">
                Md. Iquebal Hossain
              </h1>
              <p className="mt-6 max-w-[34ch] text-[clamp(1.25rem,2vw,1.6rem)] leading-snug text-[#3a4652]">{profile.headline}</p>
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
          </section>

          {/* Selected work, straight after the cover */}
          <section id="selected" className="border-t border-[#16212b] py-16">
            <h2 className="text-3xl">Selected work</h2>
            <ol className="mt-8 divide-y divide-[#e3e6ea]">
              {featured.map((p) => (
                <li key={p.id} className="grid gap-2 py-6 md:grid-cols-[5rem_minmax(0,1fr)] md:gap-8">
                  <span className="font-sans text-sm text-[#6a7480]">{p.year}</span>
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
          </section>

          <section id="research" className="border-t border-[#16212b] py-16">
            <h2 className="text-3xl">Research</h2>
            <ol className="mt-8 grid gap-x-10 gap-y-8 md:grid-cols-2">
              {rechargeSteps.map((s, i) => (
                <li key={s.title}>
                  <p className="font-sans text-sm text-[#1a5fb4]">Step {i + 1}</p>
                  <h3 className="mt-1 text-xl">{s.title}</h3>
                  <p className="mt-2 max-w-[56ch] text-base leading-relaxed text-[#3a4652]">{s.body}</p>
                </li>
              ))}
            </ol>
          </section>

          <section id="career" className="border-t border-[#16212b] py-16">
            <h2 className="text-3xl">Career</h2>
            <ol className="mt-8 divide-y divide-[#e3e6ea]">
              {career.bmda.roles.slice(0, 5).map((r) => (
                <li key={r.title + r.start} className="grid gap-1 py-4 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-8">
                  <span className="font-sans text-sm text-[#6a7480]">
                    {r.start} – {r.end}
                  </span>
                  <span className="text-lg leading-snug">
                    {r.title}
                    {r.unit ? <span className="text-[#6a7480]">, {r.unit}</span> : null}
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-10 pb-10 font-sans text-sm text-[#6a7480]">Preview ends here. Archive and contact would follow in the same style.</p>
          </section>
          <div id="archive" />
          <div id="contact" />
        </main>
      </div>
    </div>
  );
}
