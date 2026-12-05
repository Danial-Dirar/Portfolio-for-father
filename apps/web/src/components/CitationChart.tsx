'use client';

import { useState } from 'react';

/**
 * Citations per year, one series, so no legend. Bars have 4px rounded tops on a
 * shared baseline, 2px gaps, a hover/focus tooltip, and a table for screen readers.
 * The current (partial) year is hatched and labelled.
 */
export function CitationChart({ data, partialYear }: { data: { year: number; count: number }[]; partialYear: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 520;
  const H = 200;
  const pad = { top: 20, right: 8, bottom: 28, left: 34 };
  const max = Math.max(...data.map((d) => d.count));
  const niceMax = Math.ceil(max / 25) * 25;
  const innerW = W - pad.left - pad.right;
  const innerH = H - pad.top - pad.bottom;
  const slot = innerW / data.length;
  const barW = slot - 2;
  const y = (v: number) => pad.top + innerH - (v / niceMax) * innerH;
  const ticks = [0, niceMax / 2, niceMax];
  const active = hover !== null ? data[hover] : null;

  return (
    <figure className="w-full">
      <figcaption className="font-sans text-sm text-text-soft">Citations per year, Google Scholar</figcaption>
      <div className="relative mt-3">
        <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" aria-hidden="true">
          <defs>
            <pattern id="cc-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="6" height="6" fill="#1a74a0" opacity="0.35" />
              <line x1="0" y1="0" x2="0" y2="6" stroke="#1a74a0" strokeWidth="2.5" />
            </pattern>
          </defs>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={pad.left} x2={W - pad.right} y1={y(t)} y2={y(t)} stroke="var(--rule)" strokeWidth="1" />
              <text x={pad.left - 8} y={y(t) + 4} textAnchor="end" fontSize="11" className="tabular font-sans" fill="var(--text-soft)">
                {t}
              </text>
            </g>
          ))}
          {data.map((d, i) => {
            const x = pad.left + i * slot + 1;
            const top = y(d.count);
            const h = pad.top + innerH - top;
            const r = Math.min(4, h);
            const path = `M${x} ${pad.top + innerH} V${top + r} Q${x} ${top} ${x + r} ${top} H${x + barW - r} Q${x + barW} ${top} ${x + barW} ${top + r} V${pad.top + innerH} Z`;
            return (
              <g key={d.year}>
                <path
                  d={path}
                  fill={d.year === partialYear ? 'url(#cc-hatch)' : '#1a74a0'}
                  opacity={hover === null || hover === i ? 1 : 0.45}
                  className="transition-opacity duration-150"
                />
                <text x={x + barW / 2} y={H - 8} textAnchor="middle" fontSize="11" className="tabular font-sans" fill="var(--text-soft)">
                  {String(d.year).slice(2)}
                </text>
                {/* Hit target taller and wider than the mark */}
                <rect
                  x={pad.left + i * slot}
                  y={pad.top}
                  width={slot}
                  height={innerH}
                  fill="transparent"
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                />
              </g>
            );
          })}
          {/* Direct label on the latest bar only */}
          <text
            x={pad.left + (data.length - 1) * slot + 1 + barW / 2}
            y={y(data[data.length - 1].count) - 6}
            textAnchor="middle"
            fontSize="11"
            className="figures font-sans"
            fill="var(--text)"
          >
            {data[data.length - 1].count}
          </text>
        </svg>
        {active && (
          <div
            role="status"
            className="pointer-events-none absolute -top-2 rounded border border-rule bg-surface px-2.5 py-1.5 font-sans text-xs shadow-sm"
            style={{ left: `${((pad.left + (hover ?? 0) * slot + slot / 2) / W) * 100}%`, transform: 'translate(-50%, -100%)' }}
          >
            <span className="figures font-medium">{active.count}</span> citations in {active.year}
            {active.year === partialYear ? ' (so far)' : ''}
          </div>
        )}
      </div>
      <p className="mt-2 font-sans text-xs text-text-soft">{partialYear} is a partial year, shown hatched.</p>
      <table className="visually-hidden">
        <caption>Google Scholar citations per year</caption>
        <thead>
          <tr>
            <th scope="col">Year</th>
            <th scope="col">Citations</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.year}>
              <th scope="row">{d.year}</th>
              <td>{d.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
