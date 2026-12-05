'use client';

import { useEffect, useRef, useState } from 'react';

const MAX_DEPTH = 120; // metres, schematic

/**
 * The page read as a borehole: a fixed gauge on the right edge shows how deep
 * the reader is and which layer (section) they are in. Decorative; the header
 * nav carries the same information for assistive tech.
 */
export function DepthGauge() {
  const [depth, setDepth] = useState(0);
  const [layer, setLayer] = useState('Surface');
  const frame = useRef(0);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-stratum]'));
    const update = () => {
      frame.current = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      setDepth(progress);
      const probe = window.innerHeight * 0.45;
      let current = sections[0]?.dataset.stratum ?? 'Surface';
      for (const s of sections) if (s.getBoundingClientRect().top <= probe) current = s.dataset.stratum ?? current;
      setLayer(current);
    };
    const onScroll = () => {
      if (!frame.current) frame.current = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame.current);
    };
  }, []);

  const metres = Math.round(depth * MAX_DEPTH);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed right-5 top-1/2 z-40 hidden h-[52vh] -translate-y-1/2 font-sans mix-blend-difference xl:block"
    >
      <div className="relative h-full w-px bg-white/35">
        {Array.from({ length: 13 }, (_, i) => (
          <span key={i} className="absolute right-0 h-px bg-white/45" style={{ top: `${(i / 12) * 100}%`, width: i % 3 === 0 ? 10 : 5 }} />
        ))}
        <div className="absolute right-0 flex -translate-y-1/2 items-center gap-3" style={{ top: `${depth * 100}%` }}>
          <div className="figures whitespace-nowrap text-right text-[11px] leading-tight text-white">
            <div className="text-[13px]">−{metres} m</div>
            <div className="text-white/70">{layer}</div>
          </div>
          <span className="block h-2 w-2 rounded-full bg-white" />
        </div>
      </div>
    </div>
  );
}
