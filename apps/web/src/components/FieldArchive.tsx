'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import clsx from 'clsx';
import type { Photo, PhotoStory } from '@iqh/content';

type Open = { story: number; photo: number } | null;

/** Widen the last photo so the mosaic never ends with an empty cell. */
function tailSpan(n: number, i: number) {
  if (i !== n - 1 || i === 0) return undefined;
  const mobile = (n - 1) % 2 === 1 ? 'col-span-2' : 'col-span-1';
  const r = (n - 3) % 3;
  const desktop = r === 1 ? 'sm:col-span-3' : r === 2 ? 'sm:col-span-2' : 'sm:col-span-1';
  return `${mobile} ${desktop}`;
}

export function FieldArchive({ stories }: { stories: PhotoStory[] }) {
  const [open, setOpen] = useState<Open>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);

  const current: Photo | null = open ? stories[open.story].photos[open.photo] : null;
  const total = open ? stories[open.story].photos.length : 0;

  const show = (story: number, photo: number, el: HTMLButtonElement) => {
    opener.current = el;
    setOpen({ story, photo });
  };

  const step = useCallback(
    (delta: number) =>
      setOpen((o) => (o ? { ...o, photo: (o.photo + delta + stories[o.story].photos.length) % stories[o.story].photos.length } : o)),
    [stories],
  );

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, step]);

  return (
    <section id="archive" data-stratum="Sand" aria-labelledby="archive-title" className="py-24 sm:py-32">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <h2 id="archive-title" className="display text-[clamp(2.4rem,6vw,5.2rem)] lg:col-span-6">
            Field archive
          </h2>
          <p className="prose-measure text-lg leading-[1.7] text-text-soft lg:col-span-5 lg:col-start-8 lg:pt-4">
            Photographs from training in India, study tours in China, decades of fieldwork in the Barind, and the lecture halls and
            panels that followed. Select a photo to see it larger.
          </p>
        </div>

        <div className="mt-16 space-y-24">
          {stories.map((story, si) => (
            <article key={story.id} aria-labelledby={`story-${story.id}`} className="grid gap-8 lg:grid-cols-12">
              <header className="lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
                <h3 id={`story-${story.id}`} className="font-serif text-[clamp(1.6rem,2.6vw,2.2rem)] leading-tight">
                  {story.title}
                </h3>
                <p className="mt-4 max-w-[48ch] text-base leading-relaxed text-text-soft">{story.lede}</p>
              </header>
              <ul className="grid auto-rows-[9rem] grid-cols-2 gap-2 sm:auto-rows-[12rem] sm:grid-cols-3 lg:col-span-8">
                {story.photos.map((photo, pi) => (
                  <li key={photo.src} className={clsx(pi === 0 && 'col-span-2 row-span-2', tailSpan(story.photos.length, pi))}>
                    <button
                      type="button"
                      onClick={(e) => show(si, pi, e.currentTarget)}
                      className="group relative block h-full w-full overflow-hidden rounded-sm bg-surface-2 text-left"
                      aria-label={`View larger: ${photo.caption}`}
                    >
                      <Image
                        src={photo.src}
                        alt=""
                        width={photo.width}
                        height={photo.height}
                        sizes={pi === 0 ? '(min-width: 1024px) 560px, 100vw' : '(min-width: 1024px) 280px, 50vw'}
                        className="archive-photo h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                      />
                      {pi === 0 && (
                        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-10 font-sans text-sm leading-snug text-white">
                          {photo.caption}
                        </span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>

      <dialog
        ref={dialog}
        aria-labelledby="lightbox-caption"
        data-lenis-prevent
        onClose={() => {
          setOpen(null);
          opener.current?.focus();
        }}
        onClick={(e) => e.target === dialog.current && setOpen(null)}
        className="on-deep m-auto max-h-[100svh] w-[min(1200px,100vw)] max-w-none bg-transparent p-0 text-deep-ink"
      >
        {current && open && (
          <div className="flex max-h-[100svh] flex-col p-3 sm:p-6">
            <div className="mb-3 flex items-center justify-between font-sans text-sm">
              <span className="figures text-deep-soft">
                {open.photo + 1} of {total}
              </span>
              <button type="button" onClick={() => setOpen(null)} className="inline-flex h-11 items-center gap-2 px-2" autoFocus>
                Close
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
                  <path d="M3 3l10 10M13 3L3 13" />
                </svg>
              </button>
            </div>
            <Image
              key={current.src}
              src={current.src}
              alt={current.alt}
              width={current.width}
              height={current.height}
              sizes="(min-width: 1200px) 1200px, 100vw"
              quality={85}
              loading="eager"
              style={{ aspectRatio: `${current.width} / ${current.height}`, width: `min(100%, calc(72svh * ${(current.width / current.height).toFixed(3)}))` }}
              className="mx-auto h-auto rounded-sm bg-deep-2 object-contain"
            />
            <div className="mt-4 flex items-start justify-between gap-4">
              <p id="lightbox-caption" className="max-w-[70ch] text-base leading-snug">
                {current.caption}
                {current.place && <span className="block font-sans text-sm text-deep-soft">{current.place}</span>}
              </p>
              {total > 1 && (
                <div className="flex shrink-0 gap-2 font-sans text-sm">
                  <button type="button" onClick={() => step(-1)} className="h-11 rounded-full border border-white/25 px-4 hover:border-white/60">
                    Previous
                  </button>
                  <button type="button" onClick={() => step(1)} className="h-11 rounded-full border border-white/25 px-4 hover:border-white/60">
                    Next
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
