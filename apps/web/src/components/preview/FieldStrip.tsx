'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import type { Photo } from '@iqh/content';

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Card = { title: string; photo: Photo };

/** Desktop: the strip is pinned and scrolls sideways. Phones and reduced motion: a native swipeable row. */
export function FieldStrip({ cards }: { cards: Card[] }) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const el = track.current!;
        const distance = () => el.scrollWidth - window.innerWidth + 64;
        gsap.to(el, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: () => `+=${distance()}`, scrub: 0.8, pin: true, invalidateOnRefresh: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="overflow-hidden bg-[#10201a] py-20 text-[#eef3ee] lg:flex lg:h-svh lg:flex-col lg:justify-center lg:py-0">
      <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-8">
        <h2 className="font-[family-name:var(--font-archivo)] text-[clamp(2.4rem,6vw,5rem)] font-extrabold uppercase leading-[0.9] [font-stretch:75%]">
          Field notes
        </h2>
        <p className="mt-4 max-w-[52ch] text-lg text-[#b9c8bf]">India, China, the Barind, and the lecture halls that came after.</p>
      </div>
      <ul
        ref={track}
        className="mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-4 sm:px-8 lg:mt-14 lg:snap-none lg:overflow-visible lg:pl-[max(2rem,calc((100vw-1320px)/2+2rem))]"
      >
        {cards.map((c) => (
          <li key={c.photo.src} className="w-[82vw] shrink-0 snap-start sm:w-[420px] lg:w-[520px]">
            <figure>
              <Image
                src={c.photo.src}
                alt={c.photo.alt}
                width={c.photo.width}
                height={c.photo.height}
                sizes="(min-width: 1024px) 520px, 82vw"
                className="aspect-[4/3] w-full rounded-[3px] object-cover"
              />
              <figcaption className="mt-4">
                <span className="block font-[family-name:var(--font-archivo)] text-xl font-bold [font-stretch:85%]">{c.title}</span>
                <span className="mt-1 block text-sm leading-snug text-[#b9c8bf]">
                  {c.photo.caption}
                  {c.photo.place ? `. ${c.photo.place}` : ''}
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}
