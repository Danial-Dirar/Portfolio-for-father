'use client';

import Image from 'next/image';
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';

export type Plate = {
  id: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  place?: string;
  /** object-position for a cropped fill; without it the whole photo is shown. */
  focus?: string;
};

type WindowState = { active: string; show: (id: string) => void; warm: Set<string>; prepare: (id: string) => void };
const WindowContext = createContext<WindowState | null>(null);

function useWindow() {
  const ctx = useContext(WindowContext);
  if (!ctx) throw new Error('Picture window parts must sit inside <PictureWindow>');
  return ctx;
}

/**
 * Which photograph the large window shows. Any block marked data-plate="id"
 * chooses it when it crosses the middle of the screen; the field archive can
 * also choose one by click.
 */
export function PictureWindow({ initial, children }: { initial: string; children: ReactNode }) {
  const [active, setActive] = useState(initial);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const id = (e.target as HTMLElement).dataset.plate;
          if (e.isIntersecting && id) setActive(id);
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    document.querySelectorAll<HTMLElement>('[data-plate]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Photos a reader is about to open (pointer or focus on a thumbnail) start loading early
  const [warm, setWarm] = useState(() => new Set<string>());
  const prepare = (id: string) => setWarm((w) => (w.has(id) ? w : new Set(w).add(id)));

  return <WindowContext value={{ active, show: setActive, warm, prepare }}>{children}</WindowContext>;
}

const EASE = 'cubic-bezier(0.65, 0, 0.25, 1)';

/**
 * The large photograph beside the text. A new photo fills the frame from the
 * bottom up, behind a thin water line, the way a well fills.
 */
export function WindowPanel({ plates, preload }: { plates: Plate[]; preload: string[] }) {
  const { active, warm } = useWindow();
  const [view, setView] = useState(() => ({ cur: active, prev: null as string | null, turn: 0, seen: new Set([...preload, active]) }));
  if (view.cur !== active) {
    setView({ cur: active, prev: view.cur, turn: view.turn + 1, seen: new Set(view.seen).add(active) });
  }

  const layers = useRef(new Map<string, HTMLDivElement>());
  const line = useRef<HTMLSpanElement>(null);

  // Layout effect so the new layer is clipped before the first paint, never flashed whole
  useLayoutEffect(() => {
    const layer = layers.current.get(view.cur);
    if (!layer || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const h = layer.offsetHeight;
    const timing = { duration: 1000, easing: EASE };
    const fill = layer.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], timing);
    const water = line.current?.animate(
      [
        { transform: 'translateY(0)', opacity: 1 },
        { transform: `translateY(-${h * 0.92}px)`, opacity: 1, offset: 0.92 },
        { transform: `translateY(-${h}px)`, opacity: 0 },
      ],
      timing,
    );
    return () => {
      fill.cancel();
      water?.cancel();
    };
  }, [view.cur, view.turn]);

  const current = plates.find((p) => p.id === view.cur);

  return (
    <figure className="relative h-full overflow-hidden bg-[#14292e]">
      {plates
        .filter((p) => view.seen.has(p.id) || warm.has(p.id))
        .map((p) => (
          <div
            key={p.id}
            ref={(el) => {
              if (el) layers.current.set(p.id, el);
              else layers.current.delete(p.id);
            }}
            className={clsx('absolute inset-0 bg-[#14292e]', p.id === view.cur ? 'z-20' : p.id === view.prev ? 'z-10' : 'invisible')}
          >
            <Image
              src={p.src}
              alt={p.id === view.cur ? p.alt : ''}
              fill
              preload={p.id === preload[0]}
              quality={80}
              sizes="(min-width: 1280px) 46vw, 50vw"
              className={p.focus ? 'object-cover' : 'object-contain'}
              style={p.focus ? { objectPosition: p.focus } : undefined}
            />
          </div>
        ))}

      <span
        ref={line}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-0.5 bg-[#cfe4ff] opacity-0 shadow-[0_0_14px_3px_rgba(140,190,255,0.55)]"
      />

      {current && (
        <figcaption className="absolute inset-x-0 bottom-0 z-30 bg-linear-to-t from-black/75 via-black/35 to-transparent px-8 pb-7 pt-28 text-[0.95rem] leading-snug text-white xl:px-10">
          <span key={view.cur} className="block max-w-[48ch] motion-safe:animate-[fade-in_700ms_ease-out_both]">
            {current.caption}
            {current.place ? <span className="text-white/70">. {current.place}</span> : null}
          </span>
        </figcaption>
      )}
    </figure>
  );
}

/** A thumbnail in the field archive that opens its photo in the large window. */
export function PlateButton({ plate }: { plate: Plate }) {
  const { active, show, prepare } = useWindow();
  const on = active === plate.id;
  return (
    <button
      type="button"
      onPointerEnter={() => prepare(plate.id)}
      onFocus={() => prepare(plate.id)}
      onClick={() => show(plate.id)}
      aria-pressed={on}
      className={clsx(
        'relative block aspect-square w-full overflow-hidden rounded-[3px] bg-[#dfe4e1] transition-[opacity,box-shadow] duration-200',
        on ? 'opacity-100 shadow-[0_0_0_2px_#f6f7f5,0_0_0_4px_#1d5fa8]' : 'opacity-75 hover:opacity-100',
      )}
    >
      <Image src={plate.src} alt="" fill sizes="(min-width: 1280px) 9vw, 12vw" className="object-cover" />
      <span className="sr-only">Show in the large frame: {plate.caption}</span>
    </button>
  );
}

/** Section links; the one being read is marked. */
export function SectionNav({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: '-40% 0px -55% 0px' },
    );
    items.forEach((i) => {
      const el = document.getElementById(i.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav aria-label="Sections" className="min-w-0">
      <ul className="-mx-5 flex gap-x-1 overflow-x-auto px-3.5 [scrollbar-width:none] sm:-mx-10 sm:px-8 xl:-mx-16 xl:px-14">
        {items.map((i) => (
          <li key={i.id} className="shrink-0">
            <a
              href={`#${i.id}`}
              aria-current={active === i.id ? 'location' : undefined}
              className={clsx(
                'block rounded-full px-3 py-1.5 text-[0.9rem] transition-colors',
                active === i.id ? 'bg-[#14292e] text-white' : 'text-[#55676c] hover:text-[#14292e]',
              )}
            >
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
