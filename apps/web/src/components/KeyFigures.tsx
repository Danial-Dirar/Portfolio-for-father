import type { ReactNode } from 'react';

/*
  Key figures, each with a small drawing of the data behind it.
  The drawings are aria-hidden: the figure and its sentence carry the meaning.
*/

const GREEN = '#0a6b4c';
const PALE = '#cfe5da';
const H = 56; // drawing height in px; every drawing shares this baseline

export type Figure = {
  figure: string;
  text: string;
  drawing: ReactNode;
  /** Small labels under the drawing: left and (optional) right. */
  scale: [string, string?];
};

export function KeyFigures({ items }: { items: Figure[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-6 gap-y-12 sm:gap-x-10 lg:grid-cols-4 lg:gap-x-0">
      {items.map((f) => (
        <li key={f.text} className="flex flex-col lg:border-l lg:border-rule lg:px-7 lg:first:border-l-0 lg:first:pl-0 lg:last:pr-0">
          <p className="font-serif text-[clamp(1.9rem,3vw,2.6rem)] font-semibold leading-none tracking-[-0.015em]">{f.figure}</p>
          <p className="mt-2.5 max-w-[30ch] text-[0.9rem] leading-snug sm:text-[0.95rem] text-[#3c4a59]">{f.text}</p>
          <div className="mt-auto w-full max-w-[220px] pt-6">
            <div aria-hidden="true" className="h-14">
              {f.drawing}
            </div>
            <p aria-hidden="true" className="mt-1.5 flex justify-between gap-4 text-[0.78rem] text-[#6b7785]">
              <span>{f.scale[0]}</span>
              {f.scale[1] && <span>{f.scale[1]}</span>}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** A staircase: one step up for each new post, from the first year to the last. */
export function CareerSteps({ start, end, posts }: { start: number; end: number; posts: { title: string; year: number }[] }) {
  const W = 220;
  const x = (year: number) => 3 + ((year - start) / (end + 1 - start)) * (W - 6);
  const ordered = [...posts].sort((a, b) => a.year - b.year);
  const levels: { year: number; level: number }[] = [];
  const seen = new Set<string>();
  for (const p of ordered) {
    if (seen.has(p.title)) continue;
    seen.add(p.title);
    levels.push({ year: p.year, level: levels.length });
  }
  const top = levels.length - 1 || 1;
  const y = (level: number) => H - 4 - (level / top) * (H - 12);
  let d = `M ${x(start)} ${y(0)}`;
  for (const s of levels.slice(1)) d += ` H ${x(s.year)} V ${y(s.level)}`;
  d += ` H ${x(end + 1)}`;
  const last = levels[levels.length - 1];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMinYMax meet" className="h-full w-full overflow-visible">
      <path d={`${d} V ${H} H ${x(start)} Z`} fill="#e5f2ec" />
      <path d={d} fill="none" stroke={GREEN} strokeWidth="2" strokeLinejoin="round" pathLength={1} className="draw-on-view" />
      {levels.map((s) => (
        <circle key={s.year} cx={x(s.year)} cy={y(s.level)} r={s === last ? 4 : 2.5} fill={s === last ? GREEN : 'var(--surface)'} stroke={GREEN} strokeWidth="1.5" />
      ))}
    </svg>
  );
}

/** A unit chart: one dot for every `per` items. */
export function UnitDots({ total, per, columns = 14 }: { total: number; per: number; columns?: number }) {
  const count = Math.round(total / per);
  const pitch = 9;
  const rows = Math.ceil(count / columns);
  const top = H - rows * pitch;
  return (
    <svg viewBox={`0 0 220 ${H}`} preserveAspectRatio="xMinYMax meet" className="h-full w-full">
      {Array.from({ length: count }, (_, i) => (
        <circle key={i} cx={4 + (i % columns) * pitch} cy={top + 4 + Math.floor(i / columns) * pitch} r="3" fill={GREEN} />
      ))}
    </svg>
  );
}

/** One block per item, stacked in its year's column. */
export function YearBlocks({ years }: { years: number[] }) {
  const first = Math.min(...years);
  const last = Math.max(...years);
  const span = last - first + 1;
  const pitch = 220 / span;
  const block = Math.min(pitch - 2, 9);
  const byYear = new Map<number, number>();
  years.forEach((yr) => byYear.set(yr, (byYear.get(yr) ?? 0) + 1));
  return (
    <svg viewBox={`0 0 220 ${H}`} preserveAspectRatio="xMinYMax meet" className="h-full w-full">
      <line x1="0" x2="220" y1={H - 0.5} y2={H - 0.5} stroke="var(--rule)" />
      {[...byYear].flatMap(([yr, n]) =>
        Array.from({ length: n }, (_, k) => (
          <rect key={`${yr}-${k}`} x={(yr - first) * pitch + (pitch - block) / 2} y={H - 3 - (k + 1) * 8} width={block} height="6.5" rx="1.5" fill={GREEN} />
        )),
      )}
    </svg>
  );
}

/** Bars per year; the year still in progress is drawn pale. */
export function YearBars({ data, partialYear }: { data: { year: number; count: number }[]; partialYear?: number }) {
  const max = Math.max(...data.map((d) => d.count), 1);
  const pitch = 220 / data.length;
  const bar = Math.min(pitch - 5, 16);
  return (
    <svg viewBox={`0 0 220 ${H}`} preserveAspectRatio="xMinYMax meet" className="h-full w-full">
      <line x1="0" x2="220" y1={H - 0.5} y2={H - 0.5} stroke="var(--rule)" />
      {data.map((d, i) => {
        const h = Math.max(2, (d.count / max) * (H - 6));
        return (
          <path
            key={d.year}
            d={`M ${i * pitch + (pitch - bar) / 2} ${H - 1} v ${-(h - 3)} q 0 -3 3 -3 h ${bar - 6} q 3 0 3 3 v ${h - 3} Z`}
            fill={d.year === partialYear ? PALE : GREEN}
          />
        );
      })}
    </svg>
  );
}
