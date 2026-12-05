'use client';

import { useEffect, useState, type CSSProperties } from 'react';

export type Stratum = {
  id: string;
  label: string;
  /** Lithology name shown beside the water level, e.g. "clay cap". */
  layer: string;
  fill: string;
  mark: string;
  pattern: 'dash' | 'dots' | 'none';
};

const MAX_DEPTH = 120; // metres, schematic
const clamp = (n: number) => Math.min(1, Math.max(0, n));

/** Where the reader is: which section, how far through it, and how long each section is. */
function useBorehole(ids: string[]) {
  const key = ids.join(',');
  const [state, setState] = useState({ active: 0, within: 0, weights: ids.map(() => 1) });

  useEffect(() => {
    const list = key.split(',');
    let frame = 0;
    const update = () => {
      frame = 0;
      const doc = document.documentElement;
      const tops = list.map((id) => {
        const el = document.getElementById(id);
        return el ? el.getBoundingClientRect().top + window.scrollY : 0;
      });
      const ends = tops.map((_, i) => tops[i + 1] ?? doc.scrollHeight);
      const max = doc.scrollHeight - window.innerHeight;
      // The probe sits a third of the way down the screen; during the last screen of
      // scrolling it slides to the bottom so the final layer can be reached.
      const tail = clamp((window.scrollY - (max - window.innerHeight)) / window.innerHeight);
      const probe = window.scrollY + window.innerHeight * (0.35 + 0.65 * tail);
      let active = 0;
      tops.forEach((t, i) => {
        if (t <= probe) active = i;
      });
      const within = clamp((probe - tops[active]) / Math.max(1, ends[active] - tops[active]));
      setState({ active, within, weights: tops.map((t, i) => Math.max(1, ends[i] - t)) });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const ro = new ResizeObserver(schedule);
    ro.observe(document.body);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      ro.disconnect();
    };
  }, [key]);

  return state;
}

function lithology(s: Stratum): CSSProperties {
  const texture =
    s.pattern === 'dots'
      ? `radial-gradient(circle at 2px 2px, ${s.mark} 0.9px, transparent 1.2px) 0 0 / 5px 5px, `
      : s.pattern === 'dash'
        ? `repeating-linear-gradient(0deg, transparent 0 5px, ${s.mark} 5px 6px), `
        : '';
  return { background: `${texture}${s.fill}` };
}

/** The hydrogeologist's water-table symbol: an inverted triangle resting on the water line. */
function WaterTableGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 9" width="12" height="9" className={className} aria-hidden="true">
      <path d="M0.5 0.5H11.5L6 8.5Z" fill="#fff" stroke="#1a5fb4" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * The table of contents drawn as a borehole log: depth on the left, a
 * lithology column in the middle (one layer per section, as tall as the
 * section is long), descriptions on the right. A water-table marker sinks
 * through it as you read.
 */
export function BoreholeLog({ items }: { items: Stratum[] }) {
  const { active, within, weights } = useBorehole(items.map((i) => i.id));
  const total = weights.reduce((a, b) => a + b, 0);
  const before = weights.map((_, i) => weights.slice(0, i).reduce((a, b) => a + b, 0));
  const depth = (units: number) => Math.round((units / total) * MAX_DEPTH);
  const now = depth(before[active] + within * weights[active]);

  return (
    <nav aria-label="Contents" className="flex min-h-0 flex-1 flex-col font-sans">
      <ol className="flex min-h-0 flex-1 flex-col">
        {items.map((s, i) => (
          <li
            key={s.id}
            style={{ flexGrow: weights[i], flexBasis: 0 }}
            className="relative grid min-h-9 grid-cols-[2.75rem_0.75rem_minmax(0,1fr)]"
          >
            <span aria-hidden="true" className="figures -translate-y-1/2 self-start pr-2.5 text-right text-[11px] leading-none text-[#8b949c]">
              {depth(before[i])}
            </span>
            <span aria-hidden="true" className="border-x border-t border-[#16212b]/60" style={lithology(s)} />
            <a
              href={`#${s.id}`}
              aria-current={active === i ? 'location' : undefined}
              className={
                active === i
                  ? 'self-start pl-3 text-sm leading-tight text-[#16212b]'
                  : 'self-start pl-3 text-sm leading-tight text-[#6a7480] hover:text-[#16212b]'
              }
            >
              {s.label}
            </a>

            {i === active && (
              <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 z-10" style={{ top: `${within * 100}%` }}>
                <span className="absolute left-[calc(2.75rem-5px)] w-[calc(0.75rem+10px)] border-t-2 border-[#1a5fb4]" />
                <WaterTableGlyph className="absolute left-[2.75rem] top-[-10px]" />
                <span key={i} className="log-ring absolute left-[calc(2.75rem+0.375rem)] top-0 h-5 w-5 rounded-full border border-[#1a5fb4]" />
                <span className="figures absolute right-[calc(100%-2.75rem+6px)] -translate-y-1/2 whitespace-nowrap rounded-sm bg-white pl-1 text-[11px] font-medium leading-none text-[#1a5fb4]">
                  −{now} m
                </span>
                <span className="absolute left-[calc(3.5rem+0.75rem)] top-1.5 whitespace-nowrap text-[11px] leading-none text-[#1a5fb4]">
                  {s.layer}
                </span>
              </span>
            )}
          </li>
        ))}
      </ol>
      <div aria-hidden="true" className="grid grid-cols-[2.75rem_0.75rem_minmax(0,1fr)]">
        <span className="figures -translate-y-1/2 pr-2.5 text-right text-[11px] leading-none text-[#8b949c]">{MAX_DEPTH}</span>
        <span className="border-t border-[#16212b]/60" />
      </div>
    </nav>
  );
}

/** Phone version: the same layers as a thin strip under the header, with the water marker moving along it. */
export function BoreholeStrip({ items }: { items: Stratum[] }) {
  const { active, within, weights } = useBorehole(items.map((i) => i.id));
  return (
    <div aria-hidden="true" className="flex h-1.5 w-full">
      {items.map((s, i) => (
        <span key={s.id} className="relative" style={{ flexGrow: weights[i], flexBasis: 0, ...lithology(s) }}>
          {i === active && (
            <span className="absolute -top-[11px] -translate-x-1/2" style={{ left: `clamp(6px, ${within * 100}%, calc(100% - 6px))` }}>
              <WaterTableGlyph className="block" />
            </span>
          )}
        </span>
      ))}
    </div>
  );
}
