import Image from 'next/image';
import type { Photo, Profile } from '@iqh/content';

export function About({
  profile,
  ledger,
  landscape,
  portrait,
}: {
  profile: Profile;
  ledger: { figure: string; text: string }[];
  landscape: Photo;
  portrait: Photo;
}) {
  return (
    <section id="about" data-stratum="Topsoil" aria-labelledby="about-title" className="py-24 sm:py-32">
      <div className="mx-auto grid max-w-[1320px] gap-14 px-4 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 id="about-title" className="display text-[clamp(2.4rem,5.5vw,4.6rem)]">
            From a field office to the head of a department
          </h2>
          <Image
            src={portrait.src}
            alt={portrait.alt}
            width={portrait.width}
            height={portrait.height}
            sizes="(min-width: 1024px) 280px, 60vw"
            className="archive-photo mt-12 hidden aspect-[4/5] w-[280px] rounded-sm object-cover lg:block"
          />
        </div>
        <div className="space-y-6 text-lg leading-[1.7] lg:col-span-6 lg:col-start-7">
          {profile.summary.map((para, i) => (
            <p key={i} className="prose-measure">
              {para}
            </p>
          ))}
          <div className="pt-2">
            <h3 className="font-sans text-sm text-text-soft">Research interests</h3>
            <ul className="mt-3 flex flex-wrap gap-2 font-sans text-sm">
              {profile.interests.map((t) => (
                <li key={t} className="rounded-full border border-rule px-3 py-1.5">
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <dl className="mx-auto mt-20 grid max-w-[1320px] gap-x-10 px-4 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
        {ledger.map((item) => (
          <div key={item.figure} className="border-t border-text/80 py-6">
            <dt className="figures display text-[clamp(2.6rem,4.5vw,3.6rem)] text-clay">{item.figure}</dt>
            <dd className="mt-3 max-w-[30ch] text-base leading-snug text-text-soft">{item.text}</dd>
          </div>
        ))}
      </dl>

      <figure className="mx-auto mt-20 max-w-[1320px] px-4 sm:px-8">
        <Image
          src={landscape.src}
          alt={landscape.alt}
          width={landscape.width}
          height={landscape.height}
          sizes="(min-width: 1320px) 1272px, 100vw"
          className="archive-photo aspect-[21/9] w-full rounded-sm object-cover"
        />
        <figcaption className="mt-3 font-sans text-sm text-text-soft">
          {landscape.caption}. {landscape.place}.
        </figcaption>
      </figure>
    </section>
  );
}
