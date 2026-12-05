import type { Profile } from '@iqh/content';
import { ContactForm } from './ContactForm';

export function Contact({ profile }: { profile: Profile }) {
  return (
    <section id="contact" data-stratum="Aquifer" aria-labelledby="contact-title" className="on-deep bg-deep text-deep-ink">
      <div className="mx-auto grid max-w-[1320px] gap-16 px-4 pb-24 pt-16 sm:px-8 sm:pb-32 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 id="contact-title" className="display text-[clamp(2.4rem,6vw,5.2rem)]">
            Get in touch
          </h2>
          <p className="prose-measure mt-8 text-lg leading-[1.7] text-deep-soft">
            For research collaboration, thesis supervision, advisory work on groundwater and recharge, or speaking invitations.
          </p>

          <h3 className="mt-12 font-sans text-sm text-deep-soft">Email</h3>
          <ul className="mt-2 space-y-1">
            {profile.emails.map((e) => (
              <li key={e}>
                <a href={`mailto:${e}`} className="text-lg underline decoration-white/30 underline-offset-4 [overflow-wrap:anywhere] hover:decoration-aqua">
                  {e}
                </a>
              </li>
            ))}
          </ul>

          <h3 className="mt-10 font-sans text-sm text-deep-soft">Office</h3>
          <p className="mt-2 text-lg leading-snug">
            {profile.currentRole.org}
            <br />
            {profile.currentRole.place}, Bangladesh
          </p>

          <h3 className="mt-10 font-sans text-sm text-deep-soft">Profiles</h3>
          <ul className="mt-3 flex flex-wrap gap-2 font-sans text-sm">
            {profile.links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 items-center rounded-full border border-white/20 px-4 transition-colors hover:border-aqua"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-6 lg:col-start-7 lg:pt-4">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
