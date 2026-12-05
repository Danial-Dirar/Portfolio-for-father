'use client';

import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { RechargeDiagram } from '../RechargeDiagram';

type Step = { title: string; body: string; figure?: string; figureLabel?: string };

/** The four research steps beside the recharge diagram, set as a numbered figure in a book. */
export function ResearchSteps({ steps }: { steps: Step[] }) {
  const [active, setActive] = useState(0);
  const items = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    items.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="mt-10 grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] xl:gap-14">
      <figure className="sticky top-[5.25rem] z-10 -mx-4 border-b border-[#e3e6ea] bg-white px-4 pb-3 pt-3 sm:-mx-8 sm:px-8 lg:top-0 lg:mx-0 lg:px-0 xl:top-8 xl:self-start xl:border-b-0">
        <div className="h-[30svh] min-h-[200px] overflow-hidden rounded-sm bg-[#0e2a33] xl:aspect-[640/520] xl:h-auto xl:max-h-[calc(100svh-8rem)] xl:w-full">
          <RechargeDiagram step={active} />
        </div>
        <figcaption aria-live="polite" className="mt-3 font-sans text-sm text-[#5d6873]">
          <span className="text-[#16212b]">Figure 1.</span> Managed aquifer recharge in the Barind, step {active + 1} of {steps.length}:{' '}
          {steps[active]?.title.toLowerCase()}.
        </figcaption>
      </figure>

      <ol>
        {steps.map((s, i) => (
          <li
            key={s.title}
            ref={(el) => {
              items.current[i] = el;
            }}
            data-index={i}
            className={clsx(
              'flex min-h-[55svh] flex-col justify-center border-t border-[#e3e6ea] py-10 transition-opacity duration-500 xl:min-h-[75svh]',
              active === i ? 'opacity-100' : 'opacity-40',
            )}
          >
            <p className="figures font-sans text-sm text-[#1a5fb4]">Step {i + 1}</p>
            <h3 className="mt-2 text-2xl leading-snug">{s.title}</h3>
            <p className="mt-3 max-w-[56ch] text-lg leading-relaxed text-[#3a4652]">{s.body}</p>
            {s.figure && (
              <p className="mt-6 flex items-baseline gap-3">
                <span className="figures text-4xl text-[#16212b]">{s.figure}</span>
                <span className="max-w-[22ch] font-sans text-sm leading-snug text-[#5d6873]">{s.figureLabel}</span>
              </p>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
