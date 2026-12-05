import Link from 'next/link';
import Image from 'next/image';
import { Hanken_Grotesk } from 'next/font/google';
import { landscapes } from '@iqh/content';
import { getProfile, getPublications } from '@/lib/data';
import { RippleWater } from '@/components/preview/RippleWater';
import { WordReveal } from '@/components/preview/WordReveal';

const hanken = Hanken_Grotesk({ subsets: ['latin'], variable: '--font-hanken' });

export const metadata = { title: 'Direction C: Deep Water', robots: { index: false } };

export default async function DeepWater() {
  const [{ profile, portraits, rechargeSteps }, pubs] = await Promise.all([getProfile(), getPublications()]);
  const sans = 'font-[family-name:var(--font-hanken)]';
  const figures = [
    { n: rechargeSteps[3]?.figure ?? '+2.01 m', t: rechargeSteps[3]?.figureLabel ?? '' },
    { n: rechargeSteps[2]?.figure ?? '97%', t: rechargeSteps[2]?.figureLabel ?? '' },
    { n: '4,100', t: 'deep tube wells on prepaid metering' },
    { n: String(profile.metrics?.citations ?? ''), t: `citations across ${pubs.count} publications` },
  ];

  return (
    <div className={`${hanken.variable} on-deep bg-[#061a24] text-[#e6f0f3] [color-scheme:dark]`}>
      {/* Hero: rain on the canal */}
      <section className="relative flex min-h-svh flex-col justify-between overflow-hidden">
        <RippleWater src={landscapes.canal.src} alt="A Barind canal between rice fields, tinted blue, with rain rippling the surface" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#061a24]/70 via-transparent to-[#061a24]" />

        <header className={`${sans} pointer-events-none relative z-10 mx-auto flex w-full max-w-[1320px] items-center justify-between px-4 py-5 text-sm sm:px-8`}>
          <span className="pointer-events-auto text-base font-medium tracking-tight">Iquebal Hossain</span>
          <nav aria-label="Sections" className="pointer-events-auto hidden gap-7 text-[#a9c3cb] sm:flex">
            <a href="#story" className="hover:text-white">Story</a>
            <Link href="/#publications" className="hover:text-white">Publications</Link>
            <Link href="/#contact" className="hover:text-white">Contact</Link>
          </nav>
        </header>

        <div className="pointer-events-none relative z-10 mx-auto w-full max-w-[1320px] px-4 pb-14 sm:px-8">
          <h1 className={`${sans} text-[clamp(3.2rem,10vw,9.5rem)] font-extralight leading-[0.9] tracking-[-0.04em]`}>
            Md. Iquebal
            <br />
            Hossain
          </h1>
          <p className="mt-8 max-w-[44ch] font-serif text-xl leading-relaxed text-[#c9dde3]">{profile.headline}</p>
          <p className={`${sans} mt-6 text-sm text-[#8fb0ba]`}>Move your cursor over the water.</p>
        </div>
      </section>

      {/* Story statement */}
      <section id="story" className="mx-auto max-w-[1320px] px-4 py-32 sm:px-8 sm:py-44">
        <WordReveal
          className={`${sans} max-w-[22ch] text-[clamp(2rem,5vw,4.4rem)] font-light leading-[1.08] tracking-[-0.02em]`}
          text="For thirty-one years he worked to keep the Barind green. Now he is putting its monsoon water back underground."
        />
      </section>

      {/* Figures */}
      <section className="border-y border-white/10">
        <dl className="mx-auto grid max-w-[1320px] grid-cols-2 lg:grid-cols-4">
          {figures.map((f) => (
            <div key={f.n} className="border-white/10 px-4 py-12 sm:px-8 [&:not(:last-child)]:border-r">
              <dt className={`${sans} text-[clamp(2.6rem,5vw,4.4rem)] font-extralight leading-none text-[#7fd3e6]`}>{f.n}</dt>
              <dd className="mt-3 max-w-[22ch] text-base leading-snug text-[#a9c3cb]">{f.t}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Person */}
      <section className="mx-auto grid max-w-[1320px] gap-12 px-4 py-28 sm:px-8 lg:grid-cols-12">
        <figure className="lg:col-span-5">
          <Image
            src={portraits.field.src}
            alt={portraits.field.alt}
            width={portraits.field.width}
            height={portraits.field.height}
            sizes="(min-width: 1024px) 520px, 100vw"
            className="aspect-[4/5] w-full object-cover grayscale-[35%]"
          />
        </figure>
        <div className="space-y-6 text-lg leading-[1.7] text-[#c9dde3] lg:col-span-6 lg:col-start-7 lg:self-center">
          {profile.summary.map((p, i) => (
            <p key={i} className="max-w-[62ch]">
              {p}
            </p>
          ))}
          <p className={`${sans} pt-6 text-sm text-[#8fb0ba]`}>Preview ends here. Research, publications and contact would follow in this style.</p>
        </div>
      </section>
    </div>
  );
}
