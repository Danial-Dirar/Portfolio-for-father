'use client';

import { useEffect, type ReactNode } from 'react';
import Lenis from 'lenis';

/** Lenis smooth scrolling, including in-page anchor links under the sticky header. Off for reduced motion. */
export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({ lerp: 0.1, autoRaf: true, anchors: { offset: -72 } });
    return () => lenis.destroy();
  }, []);

  return <>{children}</>;
}
