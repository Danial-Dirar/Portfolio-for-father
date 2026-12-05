import type { Metrics, Publication } from '@iqh/content';
import { CitationChart } from './CitationChart';
import { PublicationExplorer } from './PublicationExplorer';

export function Publications({
  items,
  metrics,
  citationsByYear,
}: {
  items: Publication[];
  metrics?: Metrics;
  citationsByYear: { year: number; count: number }[];
}) {
  const featured = items.filter((p) => p.featured);
  const partialYear = citationsByYear[citationsByYear.length - 1]?.year ?? new Date().getFullYear();

  return (
    <section id="publications" data-stratum="Silt" aria-labelledby="pubs-title" className="py-24 sm:py-32">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 id="pubs-title" className="display text-[clamp(2.4rem,6vw,5.2rem)]">
              Publications
            </h2>
            {metrics && (
              <p className="prose-measure mt-8 text-lg leading-[1.7]">
                {items.length} journal articles, chapters, conference papers and reports.{' '}
                <a href={metrics.url} target="_blank" rel="noreferrer" className="underline decoration-rule underline-offset-4 hover:decoration-accent">
                  Google Scholar
                </a>{' '}
                counts <span className="figures">{metrics.citations}</span> citations, an h-index of <span className="figures">{metrics.hIndex}</span> and an
                i10-index of <span className="figures">{metrics.i10Index}</span>
                <span className="text-text-soft"> (as of {metrics.asOf})</span>.
              </p>
            )}
          </div>
          <div className="lg:col-span-5 lg:col-start-8 lg:pt-6">
            <CitationChart data={citationsByYear} partialYear={partialYear} />
          </div>
        </div>

        <div className="mt-20">
          <h3 className="font-serif text-2xl">Start with these</h3>
          <ol className="mt-6 grid gap-x-12 md:grid-cols-2">
            {featured.map((p) => (
              <li key={p.id} className="border-t border-text/70 py-7">
                <p className="figures font-sans text-sm text-text-soft">
                  {p.year}, <span className="italic">{p.venue}</span>
                </p>
                <h4 className="mt-2 font-serif text-xl leading-snug">
                  {p.doi ? (
                    <a
                      href={`https://doi.org/${p.doi}`}
                      target="_blank"
                      rel="noreferrer"
                      className="underline decoration-rule decoration-1 underline-offset-[5px] hover:decoration-accent"
                    >
                      {p.title}
                    </a>
                  ) : (
                    p.title
                  )}
                </h4>
                {p.summary && <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-text-soft">{p.summary}</p>}
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-20">
          <h3 className="mb-6 font-serif text-2xl">Everything</h3>
          <PublicationExplorer initial={items} />
        </div>
      </div>
    </section>
  );
}
