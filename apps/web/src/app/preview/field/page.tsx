import Link from 'next/link';
import Image from 'next/image';
import { Archivo } from 'next/font/google';
import { landscapes } from '@iqh/content';
import { getGallery, getProfile } from '@/lib/data';
import { FieldStrip } from '@/components/preview/FieldStrip';

const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo' });

export const metadata = { title: 'Direction A: Field Journal', robots: { index: false } };

export default async function FieldJournal() {
  const [{ profile, ledger, portraits }, { stories }] = await Promise.all([getProfile(), getGallery()]);
  const cards = stories.flatMap((s) => s.photos.slice(0, 2).map((photo) => ({ title: s.title, photo })));
  const display = 'font-[family-name:var(--font-archivo)] font-extrabold uppercase [font-stretch:72%]';

  return (
    <div className={`${archivo.variable} bg-[#f3f5f1] text-[#14231c]`}>
      {/* Hero: the place first */}
      <section className="relative flex min-h-svh flex-col justify-between overflow-hidden text-white">
        <Image
          src={landscapes.canal.src}
          alt={landscapes.canal.alt}
          fill
          preload
          sizes="100vw"
          quality={85}
          className="object-cover motion-safe:animate-[slowzoom_24s_ease-out_both]"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#0b1712]/90 via-[#0b1712]/35 to-[#0b1712]/30" />

        <header className="relative z-10 mx-auto flex w-full max-w-[1320px] items-center justify-between px-4 py-5 font-sans text-sm sm:px-8">
          <span className="font-serif text-lg">Iquebal Hossain</span>
          <nav aria-label="Sections" className="hidden gap-7 sm:flex">
            <a href="#about">About</a>
            <a href="#notes">Field notes</a>
            <Link href="/#publications">Publications</Link>
            <Link href="/#contact">Contact</Link>
          </nav>
        </header>

        <div className="relative z-10 mx-auto w-full max-w-[1320px] px-4 pb-12 sm:px-8 sm:pb-16">
          <p className="font-sans text-sm text-white/80">A re-excavated canal between Aman paddies, Barind Tract</p>
          <h1 className={`${display} mt-4 text-[clamp(3.6rem,13vw,12rem)] leading-[0.84]`}>
            Md. Iquebal
            <br />
            Hossain
          </h1>
          <div className="mt-8 grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
            <p className="max-w-[46ch] text-xl leading-relaxed text-white/92">{profile.headline}</p>
            <div className="flex items-center gap-4 font-sans text-sm">
              <Image src={portraits.formal.src} alt="" width={portraits.formal.width} height={portraits.formal.height} sizes="64px" className="size-16 rounded-full object-cover object-top ring-2 ring-white/60" />
              <span className="max-w-[24ch] leading-snug text-white/85">
                {profile.currentRole.title}, {profile.currentRole.org}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* About: a statement, then the person */}
      <section id="about" className="mx-auto max-w-[1320px] px-4 py-24 sm:px-8 sm:py-32">
        <p className={`${display} max-w-[16ch] text-[clamp(2.6rem,7vw,6.5rem)] leading-[0.9]`}>Thirty-one years keeping water in the Barind</p>
        <div className="mt-16 grid gap-12 lg:grid-cols-12">
          <figure className="lg:col-span-5">
            <Image src={portraits.field.src} alt={portraits.field.alt} width={portraits.field.width} height={portraits.field.height} sizes="(min-width: 1024px) 520px, 100vw" className="aspect-[4/5] w-full rounded-[3px] object-cover" />
          </figure>
          <div className="space-y-6 text-lg leading-[1.7] lg:col-span-6 lg:col-start-7 lg:self-end">
            {profile.summary.map((p, i) => (
              <p key={i} className="max-w-[62ch]">
                {p}
              </p>
            ))}
            <dl className="grid grid-cols-2 gap-x-8 gap-y-8 border-t-2 border-[#14231c] pt-8">
              {ledger.map((l) => (
                <div key={l.figure}>
                  <dt className={`${display} text-5xl leading-none text-[#2f6b3f]`}>{l.figure}</dt>
                  <dd className="mt-2 font-sans text-sm leading-snug text-[#43554b]">{l.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <div id="notes">
        <FieldStrip cards={cards} />
      </div>

      <section className="mx-auto max-w-[1320px] px-4 py-24 font-sans text-sm text-[#43554b] sm:px-8">
        Preview ends here. The rest of the site (research, publications, career, contact) would follow in this style.
      </section>
    </div>
  );
}
