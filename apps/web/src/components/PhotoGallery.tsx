'use client';

import Image from 'next/image';
import { useEffect, useId, useRef, useState } from 'react';
import clsx from 'clsx';
import type { PhotoStory } from '@iqh/content';

/** Photo archive with story filters and a full-screen viewer (native dialog). */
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
