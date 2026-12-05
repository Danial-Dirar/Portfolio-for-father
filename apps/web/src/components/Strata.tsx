/**
 * Layered band between sections. "down" goes from the surface into the deep
 * (dark) colour; "up" climbs back out. Decorative.
 */
export function Strata({ direction }: { direction: 'down' | 'up' }) {
  const layers =
    direction === 'down'
      ? [
          { d: 'M0 0 H1440 V18 C 1100 30, 760 6, 420 22 C 260 30, 120 18, 0 24 Z', fill: '#7d5a3a' },
          { d: 'M0 22 C 120 16, 260 28, 420 20 C 760 4, 1100 28, 1440 16 V44 C 1060 58, 700 34, 360 50 C 200 56, 90 46, 0 52 Z', fill: '#a8742a' },
          { d: 'M0 50 C 90 44, 200 54, 360 48 C 700 32, 1060 56, 1440 42 V66 C 1000 78, 640 58, 300 70 C 160 74, 60 68, 0 72 Z', fill: '#d8c79f' },
          { d: 'M0 70 C 60 66, 160 72, 300 68 C 640 56, 1000 76, 1440 64 V96 H0 Z', fill: 'var(--deep)' },
        ]
      : [
          { d: 'M0 0 H1440 V30 C 1000 20, 640 40, 300 28 C 160 24, 60 30, 0 26 Z', fill: 'var(--deep)' },
          { d: 'M0 26 C 60 30, 160 24, 300 28 C 640 40, 1000 20, 1440 30 V52 C 1060 42, 700 62, 360 48 C 200 42, 90 52, 0 46 Z', fill: '#d8c79f' },
          { d: 'M0 46 C 90 52, 200 42, 360 48 C 700 62, 1060 42, 1440 52 V74 C 1100 68, 760 90, 420 76 C 260 70, 120 80, 0 74 Z', fill: '#a8742a' },
          { d: 'M0 74 C 120 80, 260 70, 420 76 C 760 90, 1100 68, 1440 74 V96 H0 Z', fill: 'var(--surface)' },
        ];
  return (
    <div aria-hidden="true" className="relative -my-px">
      <svg viewBox="0 0 1440 96" preserveAspectRatio="none" className="block h-14 w-full sm:h-20">
        <rect width="1440" height="96" fill={direction === 'down' ? 'var(--surface)' : 'var(--deep)'} />
        {layers.map((l, i) => (
          <path key={i} d={l.d} fill={l.fill} />
        ))}
      </svg>
    </div>
  );
}
