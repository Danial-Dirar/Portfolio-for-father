'use client';

import Image from 'next/image';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import clsx from 'clsx';
import type { PhotoStory } from '@iqh/content';
import { RechargeDiagram } from '../RechargeDiagram';

/* ---------- Navigation ---------- */

export function NavBar({ name, items }: { name: string; items: { id: string; label: string }[] }) {
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const menuId = useId();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: '-35% 0px -60% 0px' },
    );
    items.forEach((i) => {
      const el = document.getElementById(i.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [items]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const linkClass = (id: string) =>
    clsx(
      'relative py-2 text-[0.95rem] transition-colors',
      active === id ? 'text-[#0a6b4c]' : 'text-[#3c4a59] hover:text-[#13243a]',
      "after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:origin-left after:bg-[#0a6b4c] after:transition-transform after:content-['']",
      active === id ? 'after:scale-x-100' : 'after:scale-x-0',
    );

  return (
    <header className="sticky top-0 z-50 border-b border-[#dfe5e2] bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
        <a href="#top" className="font-serif text-[1.15rem] font-semibold tracking-[-0.01em] text-[#13243a]">
          {name}
        </a>
        <nav aria-label="Sections" className="hidden items-center gap-7 lg:flex">
          {items.map((i) => (
            <a key={i.id} href={`#${i.id}`} aria-current={active === i.id ? 'location' : undefined} className={linkClass(i.id)}>
              {i.label}
            </a>
          ))}
          <a
            href="#contact"
            className="inline-flex h-10 items-center rounded-full bg-[#0a6b4c] px-5 text-[0.95rem] font-medium text-white transition-colors hover:bg-[#085a40]"
          >
            Contact
          </a>
        </nav>
        <button
          type="button"
          className="inline-flex h-10 items-center gap-2 rounded-full border border-[#cfd8d4] px-4 text-[0.95rem] lg:hidden"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
      <nav
        id={menuId}
        aria-label="Sections"
        hidden={!open}
        className="border-t border-[#dfe5e2] bg-white px-5 pb-5 pt-2 sm:px-8 lg:hidden"
      >
        <ul className="grid gap-1">
          {[...items, { id: 'contact', label: 'Contact' }].map((i) => (
            <li key={i.id}>
              <a
                href={`#${i.id}`}
                onClick={() => setOpen(false)}
                className={clsx('block rounded-lg px-3 py-2.5 text-[1.05rem]', active === i.id ? 'bg-[#e5f2ec] text-[#0a6b4c]' : 'text-[#13243a]')}
              >
                {i.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

/* ---------- Research stepper ---------- */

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

/* ---------- Photo gallery with filters and a viewer ---------- */

export function PhotoGallery({ stories }: { stories: PhotoStory[] }) {
  const [filter, setFilter] = useState('all');
  const [open, setOpen] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  const photos = stories.flatMap((s) => s.photos.map((p) => ({ ...p, story: s.id })));
  const shown = filter === 'all' ? photos : photos.filter((p) => p.story === filter);
  const current = open !== null ? shown[open] : null;
  const story = stories.find((s) => s.id === filter);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open !== null && !d.open) d.showModal();
    if (open === null && d.open) d.close();
  }, [open]);

  const step = (delta: number) => setOpen((o) => (o === null ? o : (o + delta + shown.length) % shown.length));

  return (
    <div>
      <div role="group" aria-label="Filter photos" className="mt-8 flex flex-wrap gap-2">
        {[{ id: 'all', title: 'All' }, ...stories].map((s) => {
          const count = s.id === 'all' ? photos.length : photos.filter((p) => p.story === s.id).length;
          const on = filter === s.id;
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={on}
              onClick={() => setFilter(s.id)}
              className={clsx(
                'inline-flex h-10 items-center gap-2 rounded-full border px-4 text-[0.95rem] transition-colors',
                on ? 'border-[#13243a] bg-[#13243a] text-white' : 'border-[#cfd8d4] text-[#3c4a59] hover:border-[#13243a]',
              )}
            >
              {s.title}
              <span className={on ? 'text-white/70' : 'text-[#8a96a3]'}>{count}</span>
            </button>
          );
        })}
      </div>

      <p className="mt-5 min-h-[1.7em] max-w-[70ch] leading-relaxed text-[#556270]" aria-live="polite">
        {story ? story.lede : `${photos.length} photographs from the field, workshops and lecture halls.`}
      </p>

      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {shown.map((p, i) => (
          <li key={p.src} className="motion-safe:animate-[fade-in_400ms_ease-out_both]">
            <button
              type="button"
              onClick={() => setOpen(i)}
              className="group relative block aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#e8eeeb]"
            >
              <Image
                src={p.src}
                alt=""
                fill
                sizes="(min-width: 1024px) 270px, (min-width: 640px) 33vw, 50vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
              <span className="sr-only">Open photo: {p.caption}</span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClose={() => setOpen(null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') step(1);
          if (e.key === 'ArrowLeft') step(-1);
        }}
        className="m-auto h-[100svh] max-h-none w-full max-w-none bg-[#0b1622] p-0 backdrop:bg-[#0b1622] open:motion-safe:animate-[fade-in_250ms_ease-out_both]"
      >
        {current && (
          <div className="flex h-full flex-col px-4 pb-4 pt-3 sm:px-8">
            <div className="flex items-center justify-between text-white">
              <p className="text-sm text-white/70">
                {(open ?? 0) + 1} of {shown.length}
              </p>
              <button type="button" onClick={() => setOpen(null)} className="h-10 rounded-full px-4 text-[0.95rem] hover:bg-white/10">
                Close
              </button>
            </div>
            <div className="relative mt-2 min-h-0 flex-1">
              <Image key={current.src} src={current.src} alt={current.alt} fill sizes="100vw" className="object-contain motion-safe:animate-[fade-in_300ms_ease-out_both]" />
            </div>
            <div className="mx-auto mt-4 grid w-full max-w-4xl grid-cols-2 items-start gap-3 text-white sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-4">
              <p id={titleId} className="col-span-2 text-center leading-snug sm:order-2 sm:col-span-1">
                {current.caption}
                {current.place && <span className="block text-sm text-white/65">{current.place}</span>}
              </p>
              <button type="button" onClick={() => step(-1)} className="h-11 justify-self-start rounded-full border border-white/25 px-4 hover:bg-white/10 sm:order-1">
                Previous
              </button>
              <button type="button" onClick={() => step(1)} className="h-11 justify-self-end rounded-full border border-white/25 px-4 hover:bg-white/10 sm:order-3">
                Next
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
