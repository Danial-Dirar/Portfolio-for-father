import Image from 'next/image';
import type { Photo, Profile } from '@iqh/content';
import { CrossSection } from './CrossSection';

export function Hero({ profile, portrait }: { profile: Profile; portrait: Photo }) {
  return (
    <section id="top" data-stratum="Surface" className="relative flex min-h-[100svh] flex-col pt-20 sm:pt-24">
      <div className="mx-auto grid w-full max-w-[1320px] flex-1 items-end gap-10 px-4 pb-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16 lg:pb-14">
        <div className="min-w-0">
          <div className="hero-fade mb-6 flex items-center gap-3" style={{ ['--i' as string]: 0 }}>
            <Image
              src={portrait.src}
              alt=""
              width={portrait.width}
              height={portrait.height}
              sizes="56px"
              className="size-14 rounded-full border border-rule bg-white object-cover object-top lg:hidden"
            />
            <p className="font-sans text-sm text-text-soft">PhD, Fellow of the Institution of Engineers, Bangladesh</p>
          </div>
          <h1 className="display text-[clamp(3.25rem,9vw,8rem)]">
            <span className="hero-line block overflow-hidden pb-[0.06em]">
              <span style={{ ['--i' as string]: 0 }}>Md. Iquebal</span>
            </span>
            <span className="hero-line block overflow-hidden pb-[0.06em]">
              <span style={{ ['--i' as string]: 1 }}>Hossain</span>
            </span>
          </h1>
          <p className="hero-fade prose-measure mt-6 text-lg leading-relaxed sm:text-xl" style={{ ['--i' as string]: 2 }}>
            {profile.headline}
          </p>
          <p className="hero-fade mt-4 max-w-[52ch] font-sans text-sm leading-relaxed text-text-soft" style={{ ['--i' as string]: 3 }}>
            {profile.currentRole.title}, {profile.currentRole.org}, {profile.currentRole.place}
          </p>
          <div className="hero-fade mt-8 flex flex-wrap gap-3 font-sans text-sm" style={{ ['--i' as string]: 4 }}>
            <a href="#research" className="inline-flex h-11 items-center rounded-full bg-text px-5 text-surface transition-opacity hover:opacity-85">
              Read the research
            </a>
            <a href="#contact" className="inline-flex h-11 items-center rounded-full border border-text/30 px-5 transition-colors hover:border-text">
              Get in touch
            </a>
          </div>
        </div>

        {/* The portrait as a core sample: the person above the layers he worked in */}
        <figure className="hero-fade hidden w-[260px] lg:block" style={{ ['--i' as string]: 2 }}>
          <div className="overflow-hidden rounded-t-[130px] rounded-b-md border border-rule bg-white">
            <Image
              src={portrait.src}
              alt={portrait.alt}
              width={portrait.width}
              height={portrait.height}
              preload
              quality={85}
              sizes="260px"
              className="aspect-[4/5] w-full object-cover object-top"
            />
            <div aria-hidden="true">
              <div className="h-3 bg-[#7d5a3a]" />
              <div className="h-5 bg-ochre" />
              <div className="h-4 bg-[#d8c79f]" />
              <div className="h-6 bg-[#1a74a0]" />
            </div>
          </div>
        </figure>
      </div>

      <CrossSection />
    </section>
  );
}
