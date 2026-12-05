import clsx from 'clsx';

/**
 * The four-step recharge diagram. `step` (0–3) drives every change through CSS
 * transitions, so it stays light and respects reduced motion via the global rule.
 */
export function RechargeDiagram({ step }: { step: number }) {
  const tableY = [58, 46, 34, 0][step] ?? 0;
  const t = 'transition-[opacity,transform] duration-700 ease-[cubic-bezier(.3,.7,.2,1)] motion-reduce:transition-none';

  return (
    <svg viewBox="0 0 640 520" className="h-full w-full text-[22px] sm:text-[14px]" role="img" aria-labelledby="rd-title">
      <title id="rd-title">
        {
          [
            'The water table sits low beneath the clay while a deep tube well pumps',
            'Rain and runoff fill the pond and canal',
            'Pond water flows through the treatment unit',
            'Treated water flows down the recharge well and the water table rises',
          ][step]
        }
      </title>
      <defs>
        <clipPath id="rd-aq">
          <rect x="0" y="330" width="640" height="190" />
        </clipPath>
        <pattern id="rd-clay" width="22" height="14" patternUnits="userSpaceOnUse">
          <path d="M2 7 h10" stroke="#8a5d20" strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
        </pattern>
        <pattern id="rd-sand" width="12" height="12" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.2" fill="#a89366" />
          <circle cx="9" cy="9" r="1" fill="#a89366" />
        </pattern>
      </defs>

      {/* Ground layers */}
      <rect x="0" y="120" width="640" height="22" fill="#7d5a3a" />
      <rect x="0" y="142" width="640" height="188" fill="#a8742a" />
      <rect x="0" y="142" width="640" height="188" fill="url(#rd-clay)" />
      <rect x="0" y="330" width="640" height="190" fill="#d8c79f" />
      <rect x="0" y="330" width="640" height="190" fill="url(#rd-sand)" />

      {/* Groundwater */}
      <g clipPath="url(#rd-aq)">
        <g className={t} style={{ transform: `translateY(${tableY}px)` }}>
          <rect x="0" y="372" width="640" height="200" fill="#1a74a0" opacity="0.8" />
          <line x1="0" y1="372" x2="640" y2="372" stroke="#cfe9f3" strokeWidth="2" strokeDasharray="10 8" />
          <text x="20" y="364" className="font-sans" fontSize="1em" fill="#0e2a33">
            Water table
          </text>
        </g>
      </g>

      {/* Rain */}
      <g className={clsx(t, step >= 1 ? 'opacity-100' : 'opacity-0')} stroke="#74c4dc" strokeWidth="2" strokeLinecap="round">
        {[70, 100, 130, 160, 190, 220, 85, 145, 205].map((x, i) => (
          <line key={i} className="rain-drop" style={{ ['--d' as string]: `${(i * 0.17) % 1.4}s` }} x1={x} y1={40 + (i % 3) * 14} x2={x - 5} y2={56 + (i % 3) * 14} />
        ))}
      </g>

      {/* Pond: fills from step 1 */}
      <path d="M50 120 C 90 168, 230 168, 270 120 Z" fill="#0e2a33" opacity="0.35" />
      <path
        d="M50 120 C 90 168, 230 168, 270 120 Z"
        fill="#1a74a0"
        className={t}
        style={{ transformOrigin: '160px 160px', transform: `scaleY(${step >= 1 ? 1 : 0.25})` }}
      />
      <text x="128" y="108" className="font-sans" fontSize="1em" fill="#e6ece8">
        Pond
      </text>

      {/* Treatment unit: highlighted at step 2 */}
      <g>
        <path d="M270 128 H 300" stroke="#e6ece8" strokeWidth="3" />
        <rect
          x="300"
          y="82"
          width="110"
          height="58"
          rx="4"
          fill="#0e2a33"
          stroke={step === 2 ? '#74c4dc' : '#e6ece8'}
          strokeWidth={step === 2 ? 3 : 2}
          className="transition-[stroke] duration-500"
        />
        <rect x="305" y="90" width="100" height="12" fill="#c9b78c" />
        <rect x="305" y="102" width="100" height="12" fill="#9a8a68" />
        <rect x="305" y="114" width="100" height="20" fill="#5f6b63" />
        <g className={clsx(t, step >= 2 ? 'opacity-100' : 'opacity-0')}>
          {[0, 1, 2].map((i) => (
            <circle key={i} className="percolate" style={{ ['--d' as string]: `${i * 0.9}s`, ['--drop' as string]: '40px' }} cx={330 + i * 25} cy="88" r="3.5" fill="#74c4dc" />
          ))}
        </g>
        <text x="300" y="70" className="font-sans" fontSize="1em" fill="#e6ece8">
          Treatment unit
        </text>
      </g>

      {/* Recharge well: flows at step 3 */}
      <g>
        <path d="M410 128 H 436" stroke="#e6ece8" strokeWidth="3" />
        <rect x="436" y="104" width="24" height="300" fill="#0e2a33" stroke="#e6ece8" strokeWidth="2" />
        {[300, 324, 348, 372, 396].map((y) => (
          <line key={y} x1="436" y1={y} x2="460" y2={y} stroke="#e6ece8" strokeWidth="1.5" />
        ))}
        <g className={clsx(t, step >= 3 ? 'opacity-100' : 'opacity-0')}>
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} className="percolate" style={{ ['--d' as string]: `${i * 0.6}s`, ['--drop' as string]: '270px' }} cx="448" cy="116" r="5" fill="#74c4dc" />
          ))}
        </g>
        <text x="470" y="250" className="font-sans" fontSize="1em" fill="#1f1305">
          Recharge well
        </text>
      </g>

      {/* Deep tube well: pumping arrow at step 0 */}
      <g>
        <rect x="560" y="86" width="44" height="34" fill="#0e2a33" stroke="#e6ece8" strokeWidth="2" />
        <rect x="578" y="120" width="8" height="380" fill="#e6ece8" opacity="0.85" />
        <g className={clsx(t, step === 0 ? 'opacity-100' : 'opacity-0')}>
          <path d="M600 440 V 160" stroke="#74c4dc" strokeWidth="2.5" strokeDasharray="6 6" />
          <path d="M592 172 L 600 158 L 608 172" fill="none" stroke="#74c4dc" strokeWidth="2.5" />
        </g>
        <text x="604" y="76" textAnchor="end" className="font-sans" fontSize="1em" fill="#e6ece8">
          Tube well
        </text>
      </g>

      <text x="20" y="240" className="font-sans" fontSize="1em" fill="#1f1305">
        Barind clay
      </text>
      <text x="20" y="510" className="font-sans" fontSize="1em" fill="#0e2a33">
        Aquifer
      </text>
    </svg>
  );
}
