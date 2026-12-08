import Link from 'next/link';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { PrintButton } from '@/components/PrintButton';
import { DownloadCvButton } from '@/components/DownloadCvButton';
import { authorParts, citation, OWN_NAME, type CvEntry } from '@/lib/cv';
import { getCv } from '@/lib/data';

export const metadata: Metadata = {
  title: 'CV',
  description: 'Curriculum vitae of Dr Md. Iquebal Hossain: education, employment, publications, training and service.',
  alternates: { canonical: '/cv' },
};

const pill = 'inline-flex h-11 items-center rounded-full px-5 font-medium transition-colors';

function Section({ id, title, lead, children }: { id: string; title: string; lead?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`cv-${id}`} className="mt-9 print:mt-7">
      <h2 id={`cv-${id}`} className="break-after-avoid border-b border-text pb-1 font-serif text-[1.25rem] font-semibold leading-tight">
        {title}
      </h2>
      {lead && <p className="mt-2 text-[0.95rem] text-text-soft">{lead}</p>}
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Entry({ e }: { e: CvEntry }) {
  return (
    <div className="grid break-inside-avoid gap-x-6 py-1.5 sm:grid-cols-[8.5rem_minmax(0,1fr)] print:grid-cols-[8.5rem_minmax(0,1fr)]">
      <p className="text-[0.9rem] leading-snug text-text-soft tabular sm:pt-0.5">{e.when}</p>
      <div className="min-w-0">
        <p className="font-semibold leading-snug">{e.heading}</p>
        {e.sub && <p className="text-[0.95rem] leading-snug text-[#3c4a59]">{e.sub}</p>}
        {e.notes && e.notes.length > 0 && (
          <ul className="mt-1 grid list-disc gap-0.5 pl-5 text-[0.93rem] leading-snug text-[#3c4a59] marker:text-[#9fb0a9]">
            {e.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default async function CvPage() {
  const cv = await getCv();

  return (
    <div className="min-h-dvh bg-surface-2 print:bg-white">
      <header className="sticky top-0 z-10 border-b border-rule bg-surface/95 backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-[52rem] flex-wrap items-center justify-between gap-3 px-5 py-3">
          <Link href="/" className="font-medium text-accent underline-offset-[3px] hover:underline">
            Back to the site
          </Link>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <PrintButton className={`${pill} border border-[#c5d0cb] bg-card hover:border-text`} />
            <DownloadCvButton cv={cv} className={`${pill} bg-accent text-white hover:bg-[#08583e] disabled:cursor-wait disabled:opacity-80`} />
          </div>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-[52rem] sm:px-5 sm:py-10 print:max-w-none print:p-0">
        <article className="bg-card print:bg-white px-5 py-10 text-[1rem] leading-relaxed sm:rounded sm:px-[15mm] sm:py-[16mm] sm:shadow-[0_1px_2px_rgba(19,36,58,0.06),0_12px_40px_-18px_rgba(19,36,58,0.25)] print:p-0 print:shadow-none">
          <header>
            <p className="text-[0.85rem] font-medium uppercase tracking-[0.08em] text-accent">Curriculum vitae</p>
            <h1 className="mt-1 font-serif text-[2.3rem] font-semibold leading-[1.1] tracking-[-0.015em]">
              {cv.name}
              {cv.honorific ? `, ${cv.honorific}` : ''}
            </h1>
            <p className="mt-1.5 text-[1.05rem] font-medium">{cv.title}</p>
            <p className="text-[0.98rem] text-[#3c4a59]">{cv.post}</p>
            <dl className="mt-4 grid gap-x-8 gap-y-1 text-[0.92rem] sm:grid-cols-2 print:grid-cols-2">
              {cv.contact.map((c) => (
                // Web addresses are long, so each gets a whole line with an aligned label.
                <div
                  key={c.label + c.value}
                  className={
                    c.href?.startsWith('http')
                      ? 'flex min-w-0 gap-2 sm:col-span-2 sm:grid sm:grid-cols-[10.5rem_minmax(0,1fr)] print:col-span-2 print:grid print:grid-cols-[10.5rem_minmax(0,1fr)]'
                      : 'flex min-w-0 gap-2'
                  }
                >
                  <dt className="shrink-0 text-text-soft">{c.label}</dt>
                  <dd className="min-w-0 [overflow-wrap:anywhere]">
                    {c.href ? (
                      <a href={c.href} className="text-accent underline decoration-accent/30 underline-offset-2 hover:decoration-accent print:text-text print:no-underline">
                        {c.value}
                      </a>
                    ) : (
                      c.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </header>

          <Section id="profile" title="Profile">
            <div className="grid gap-2.5 text-[0.98rem] text-[#3c4a59]">
              {cv.summary.map((p) => (
                <p key={p.slice(0, 40)}>{p}</p>
              ))}
            </div>
          </Section>

          {cv.sections.map((s) => (
            <Section key={s.id} id={s.id} title={s.title} lead={s.lead}>
              {s.list && <p className="text-[0.95rem] text-[#3c4a59]">{s.list.join('; ')}.</p>}
              {s.entries && (
                <div className={`grid ${s.list ? 'mt-3' : ''}`}>
                  {s.entries.map((e, i) => (
                    <Entry key={i} e={e} />
                  ))}
                </div>
              )}
              {s.publications?.map((group) => (
                <div key={group.title} className="mt-4 first:mt-0">
                  <h3 className="break-after-avoid font-semibold">
                    {group.title} <span className="font-normal text-text-soft">({group.items.length})</span>
                  </h3>
                  <ol className="mt-1.5 grid list-decimal gap-1.5 pl-6 text-[0.93rem] leading-snug text-[#3c4a59] marker:text-text-soft">
                    {group.items.map((p) => {
                      const c = citation(p);
                      return (
                        <li key={p.id} className="break-inside-avoid pl-1">
                          {authorParts(p.authors).map((part, i) =>
                            part === OWN_NAME ? (
                              <strong key={i} className="font-semibold text-text">
                                {part}
                              </strong>
                            ) : (
                              <span key={i}>{part}</span>
                            ),
                          )}{' '}
                          {c.year} {c.title} <em>{c.venue}</em>
                          {c.rest}
                          {c.doi && (
                            <>
                              {' '}
                              <a href={`https://doi.org/${c.doi}`} className="text-accent [overflow-wrap:anywhere] print:text-text-soft">
                                doi:{c.doi}
                              </a>
                            </>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </div>
              ))}
            </Section>
          ))}
        </article>
      </main>
    </div>
  );
}
