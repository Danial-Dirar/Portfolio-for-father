'use client';

import { useId, useRef, useState, type KeyboardEvent } from 'react';
import clsx from 'clsx';
import { RechargeDiagram } from './RechargeDiagram';

type Step = { title: string; body: string; figure?: string; figureLabel?: string; ref?: string };
type Ref = { title: string; doi?: string; venue: string; year: number };

export function ResearchTabs({ steps, refs }: { steps: Step[]; refs: Record<string, Ref> }) {
  const [step, setStep] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const base = useId();
  const s = steps[step];
  const ref = s?.ref ? refs[s.ref] : undefined;

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const delta = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = (step + delta + steps.length) % steps.length;
    setStep(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-12">
      <div role="tablist" aria-label="Steps of managed aquifer recharge" aria-orientation="vertical" onKeyDown={onKey} className="grid gap-2 self-start">
        {steps.map((t, i) => (
          <button
            key={t.title}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${base}-tab-${i}`}
            aria-selected={step === i}
            aria-controls={`${base}-panel`}
            tabIndex={step === i ? 0 : -1}
            onClick={() => setStep(i)}
            className={clsx(
              'flex items-center gap-4 rounded-xl border px-4 py-3.5 text-left transition-colors',
              step === i ? 'border-[#7fd1ad] bg-white/10 text-white' : 'border-white/10 text-white/70 hover:border-white/25 hover:text-white',
            )}
          >
            <span
              className={clsx(
                'grid size-9 shrink-0 place-items-center rounded-full font-serif text-[1.05rem] transition-colors',
                step === i ? 'bg-[#7fd1ad] text-[#0b2a20]' : 'bg-white/10',
              )}
            >
              {i + 1}
            </span>
            <span className="text-[1.02rem] font-medium leading-snug">{t.title}</span>
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`${base}-panel`} aria-labelledby={`${base}-tab-${step}`} className="grid gap-8 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="aspect-[640/520] overflow-hidden rounded-2xl bg-[#0e2a33] ring-1 ring-white/10">
          <RechargeDiagram step={step} />
        </div>
        <div key={step} className="motion-safe:animate-[fade-in_500ms_ease-out_both]">
          <p className="text-[0.95rem] text-[#9fb4c8]">
            Step {step + 1} of {steps.length}
          </p>
          <h3 className="mt-2 font-serif text-[1.8rem] leading-tight">{s.title}</h3>
          <p className="mt-4 text-[1.06rem] leading-[1.7] text-[#d4dee8]">{s.body}</p>
          {s.figure && (
            <p className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-serif text-[2.6rem] leading-none text-[#7fd1ad]">{s.figure}</span>
              <span className="text-[#9fb4c8]">{s.figureLabel}</span>
            </p>
          )}
          {ref && (
            <p className="mt-6 text-[0.92rem] leading-snug text-[#9fb4c8] [overflow-wrap:anywhere]">
              Source:{' '}
              {ref.doi ? (
                <a href={`https://doi.org/${ref.doi}`} target="_blank" rel="noreferrer" className="text-white underline decoration-white/30 underline-offset-4 hover:decoration-[#7fd1ad]">
                  {ref.title}
                </a>
              ) : (
                <span className="text-white">{ref.title}</span>
              )}
              , {ref.venue}, {ref.year}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
