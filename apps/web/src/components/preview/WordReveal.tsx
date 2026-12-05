'use client';

import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** A statement whose words brighten one by one as it scrolls through the viewport. */
export function WordReveal({ text, className }: { text: string; className?: string }) {
  const root = useRef<HTMLParagraphElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '[data-word]',
          { opacity: 0.18 },
          { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 80%', end: 'bottom 45%', scrub: true } },
        );
      });
    },
    { scope: root },
  );
  return (
    <p ref={root} className={className}>
      {text.split(' ').map((w, i) => (
        <span key={i} data-word>
          {w}{' '}
        </span>
      ))}
    </p>
  );
}
