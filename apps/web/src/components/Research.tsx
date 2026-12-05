'use client';

import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import type { Publication } from '@iqh/content';
import { RechargeDiagram } from './RechargeDiagram';

type Step = { title: string; body: string; figure?: string; figureLabel?: string; ref?: string };

export function Research({ steps, refs }: { steps: Step[]; refs: Record<string, Pick<Publication, 'title' | 'doi' | 'year' | 'venue'>> }) {
  const [active, setActive] = useState(0);
  const items = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    items.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <section id="research" data-stratum="Clay cap" aria-labelledby="research-title" className="on-deep bg-deep text-deep-ink">
      <div className="mx-auto max-w-[1320px] px-4 pb-10 pt-20 sm:px-8 sm:pt-28">
        <h2 id="research-title" className="display max-w-[16ch] text-[clamp(2.4rem,6vw,5.2rem)]">
          Putting water back under the Barind
        </h2>
        <p className="prose-measure mt-8 text-lg leading-[1.7] text-deep-soft">
          The Barind Tract in northwest Bangladesh grows rice on water pumped from below. His research, from a 2011 groundwater model to
          the treatment unit at the heart of his PhD, asks how to return monsoon water to that aquifer at a scale that matters.
        </p>
      </div>

      <div className="mx-auto grid max-w-[1320px] gap-6 px-4 pb-24 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:pb-32">
        {/* Sticky diagram */}
        <div className="sticky top-16 z-10 -mx-4 bg-deep px-4 pb-4 pt-2 sm:-mx-8 sm:px-8 lg:top-24 lg:col-span-7 lg:mx-0 lg:self-start lg:bg-transparent lg:px-0">
          <div className="h-[34svh] min-h-[220px] overflow-hidden rounded-md border border-white/10 bg-deep-2 lg:aspect-[640/520] lg:h-auto lg:max-h-[calc(100svh-9rem)] lg:w-full">
            <RechargeDiagram step={active} />
          </div>
          <p aria-live="polite" className="mt-2 font-sans text-xs text-deep-soft">
            Step {active + 1} of {steps.length}: {steps[active]?.title}
          </p>
        </div>

        {/* Steps */}
        <ol className="lg:col-span-5">
          {steps.map((step, i) => {
            const ref = step.ref ? refs[step.ref] : undefined;
            return (
              <li
                key={step.title}
                ref={(el) => {
                  items.current[i] = el;
                }}
                data-index={i}
                className={clsx(
                  'flex min-h-[70svh] flex-col justify-center border-t border-white/15 py-12 transition-opacity duration-500 lg:min-h-[85svh]',
                  active === i ? 'opacity-100' : 'opacity-45',
                )}
              >
                <span className="figures font-sans text-sm text-aqua">Step {i + 1}</span>
                <h3 className="mt-3 font-serif text-[clamp(1.75rem,3vw,2.4rem)] leading-tight">{step.title}</h3>
                <p className="mt-5 text-lg leading-[1.7] text-deep-soft">{step.body}</p>
                {step.figure && (
                  <p className="mt-8 flex items-baseline gap-4">
                    <span className="figures display text-[clamp(2.6rem,5vw,4rem)] text-aqua">{step.figure}</span>
                    <span className="max-w-[18ch] font-sans text-sm leading-snug text-deep-soft">{step.figureLabel}</span>
                  </p>
                )}
                {ref?.doi && (
                  <a
                    href={`https://doi.org/${ref.doi}`}
                    className="mt-8 inline-block max-w-[46ch] font-sans text-sm leading-snug text-deep-ink underline decoration-white/30 underline-offset-4 hover:decoration-aqua"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {ref.title} <span className="text-deep-soft">({ref.venue}, {ref.year})</span>
                  </a>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
