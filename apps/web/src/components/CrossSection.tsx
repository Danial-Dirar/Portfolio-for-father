'use client';

import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/* Seeded so server and client render the same marks */
function seeded(n: number) {
  let s = n;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const rnd = seeded(7);
const RAIN = Array.from({ length: 26 }, (_, i) => ({ x: 400 + rnd() * 270, y: -10 + rnd() * 40, d: (i * 0.11) % 1.4 }));
const CLAY = Array.from({ length: 220 }, () => ({ x: rnd() * 1440, y: 104 + rnd() * 104, w: 6 + rnd() * 10 }));
const SAND = Array.from({ length: 360 }, () => ({ x: rnd() * 1440, y: 222 + rnd() * 136, r: 0.9 + rnd() * 1.3 }));
const PADDY = Array.from({ length: 90 }, (_, i) => (i < 30 ? 30 + i * 12.5 : 820 + (i - 30) * 10.4));
const DROPS = Array.from({ length: 6 }, (_, i) => ({ d: i * 0.53 }));

/**
 * Schematic cross-section of the Barind: pond, treatment unit, recharge well,
 * clay cap and aquifer. Rain falls into the pond, water percolates down the
 * well, and the water table rises as the reader scrolls deeper into the page.
 */
export function CrossSection() {
  const root = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '[data-water-table]',
          { y: 64 },
          {
            y: 0,
            ease: 'none',
            scrollTrigger: { trigger: document.body, start: 'top top', end: '+=1400', scrub: 0.6 },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <svg
      ref={root}
      className="hero-strata block h-[clamp(220px,25vw,420px)] w-full"
      viewBox="0 0 1440 360"
      preserveAspectRatio="xMidYMax slice"
      role="img"
      aria-labelledby="xs-title xs-desc"
    >
      <title id="xs-title">Schematic cross-section of managed aquifer recharge in the Barind Tract</title>
      <desc id="xs-desc">
        Rain fills a pond. Water passes through a treatment unit and down a recharge well, through the Barind clay into the
        aquifer, where the water table rises.
      </desc>

      <defs>
        <linearGradient id="xs-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a74a0" stopOpacity="0.85" />
          <stop offset="1" stopColor="#0e4f6e" stopOpacity="0.95" />
        </linearGradient>
        <clipPath id="xs-aquifer">
          <rect x="0" y="216" width="1440" height="144" />
        </clipPath>
      </defs>

      {/* Topsoil */}
      <path d="M0 72 C 200 68, 330 74, 420 72 L 430 72 C 470 112, 640 112, 680 72 L 1440 70 L 1440 100 L 0 100 Z" fill="#7d5a3a" opacity="0.9" />
      {/* Barind clay */}
      <path d="M0 98 L 1440 98 L 1440 214 C 1100 222, 800 208, 400 216 C 250 219, 120 212, 0 216 Z" fill="#a8742a" />
      {CLAY.map((c, i) => (
        <line key={i} x1={c.x} y1={c.y} x2={c.x + c.w} y2={c.y} stroke="#8a5d20" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
      ))}
      {/* Sand and aquifer */}
      <rect x="0" y="212" width="1440" height="148" fill="#d8c79f" />
      {SAND.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#a89366" opacity="0.7" />
      ))}

      {/* Groundwater: rises with scroll */}
      <g clipPath="url(#xs-aquifer)">
        <g data-water-table>
          <g className="water-ripple">
            <path
              d="M-40 262 C 80 256, 160 268, 280 262 S 520 256, 640 262 S 880 268, 1000 262 S 1240 256, 1360 262 S 1500 266, 1520 262 L 1520 420 L -40 420 Z"
              fill="url(#xs-water)"
              opacity="0.78"
            />
            <path
              d="M-40 262 C 80 256, 160 268, 280 262 S 520 256, 640 262 S 880 268, 1000 262 S 1240 256, 1360 262 S 1500 266, 1520 262"
              fill="none"
              stroke="#cfe9f3"
              strokeWidth="2"
              strokeDasharray="10 8"
            />
          </g>
          <text x="842" y="254" className="font-sans" fontSize="13" fill="#0e2a33">
            Water table
          </text>
        </g>
      </g>

      {/* Pond */}
      <path d="M438 80 C 480 108, 630 108, 672 80 Z" fill="url(#xs-water)" />
      {/* Rain */}
      <g stroke="#1a74a0" strokeWidth="1.5" strokeLinecap="round">
        {RAIN.map((r, i) => (
          <line key={i} className="rain-drop" style={{ ['--d' as string]: `${r.d}s` }} x1={r.x} y1={r.y} x2={r.x - 4} y2={r.y + 12} />
        ))}
      </g>

      {/* Treatment unit with layered media */}
      <g>
        <path d="M672 82 L 700 82" stroke="#0e2a33" strokeWidth="3" />
        <rect x="700" y="46" width="70" height="44" rx="3" fill="#eef0ea" stroke="#0e2a33" strokeWidth="2" />
        <rect x="703" y="54" width="64" height="9" fill="#c9b78c" />
        <rect x="703" y="63" width="64" height="9" fill="#9a8a68" />
        <rect x="703" y="72" width="64" height="15" fill="#5f6b63" />
      </g>

      {/* Recharge well */}
      <g>
        <rect x="778" y="62" width="18" height="250" fill="#eef0ea" stroke="#0e2a33" strokeWidth="2" />
        <path d="M770 84 L 778 84" stroke="#0e2a33" strokeWidth="3" />
        {DROPS.map((d, i) => (
          <circle
            key={i}
            className="percolate"
            style={{ ['--d' as string]: `${d.d}s`, ['--drop' as string]: '232px' }}
            cx="787"
            cy="72"
            r="4"
            fill="#1a74a0"
          />
        ))}
        <g stroke="#0e2a33" strokeWidth="1.5">
          {[230, 248, 266, 284, 302].map((y) => (
            <line key={y} x1="778" y1={y} x2="796" y2={y} />
          ))}
        </g>
      </g>

      {/* Deep tube well and pump house */}
      <g>
        <rect x="1060" y="44" width="40" height="28" fill="#eef0ea" stroke="#0e2a33" strokeWidth="2" />
        <path d="M1060 44 L 1080 32 L 1100 44" fill="none" stroke="#0e2a33" strokeWidth="2" />
        <rect x="1077" y="72" width="6" height="276" fill="#0e2a33" />
      </g>

      {/* Paddy */}
      <g stroke="#5b7f3a" strokeWidth="1.6" strokeLinecap="round">
        {PADDY.map((x, i) => (
          <path key={i} d={`M${x} 71 l -2 -9 M${x} 71 l 0 -11 M${x} 71 l 3 -8`} />
        ))}
      </g>

      {/* Labels */}
      <g className="font-sans" fontSize="13" fill="#0e2a33">
        <text x="520" y="60">Pond</text>
        <text x="700" y="36">Treatment unit</text>
        <text x="806" y="150" fill="#2b1b06">Recharge well</text>
        <text x="470" y="160" fill="#2b1b06">Barind clay</text>
        <text x="470" y="340">Aquifer</text>
        <text x="1110" y="62">Deep tube well</text>
      </g>
      <text x="1424" y="350" textAnchor="end" className="font-sans" fontSize="11" fill="#0e2a33" opacity="0.7">
        Schematic, not to scale
      </text>
    </svg>
  );
}
