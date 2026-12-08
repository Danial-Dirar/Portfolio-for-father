import Link from 'next/link';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import Loading from '../loading';
import { loadContent } from '@/lib/admin';
import { sections } from '@/components/admin/sections';

export const metadata: Metadata = { title: 'Start' };

const when = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Dhaka' });

async function Overview() {
  const { content, updatedAt, version } = await loadContent('/admin');
  const photos = content.stories.reduce((n, s) => n + s.photos.length, 0);
  const counts: Record<string, string> = {
    profile: `${content.profile.summary.length} About paragraphs, ${content.profile.links.length} links`,
    figures: `${content.rechargeSteps.length} research steps, citations from ${content.citationsByYear[0]?.year} to ${content.citationsByYear.at(-1)?.year}`,
    career: `${content.career.academic.length + 2} organisations, ${content.career.training.length} training courses`,
    publications: `${content.publications.length} publications`,
  };

  return (
    <>
      <p className="mt-3 max-w-[62ch] text-[1.05rem] text-text-soft">
        Changes appear on the site as soon as you save them. {version > 1 ? `Last saved ${when(updatedAt)} (Dhaka time).` : 'Nothing has been changed here yet.'}
      </p>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2">
        {[...sections.map((s) => ({ href: `/admin/${s.slug}`, title: s.title, intro: s.intro, count: counts[s.slug] })), {
          href: '/admin/photos',
          title: 'Photos',
          intro: 'Upload, replace and delete photos, and edit their captions.',
          count: `${photos} photos in ${content.stories.length} albums`,
        }].map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="group block h-full rounded-2xl border border-rule p-5 transition-colors hover:border-accent hover:bg-recharge-soft/40 sm:p-6">
              <h2 className="font-serif text-[1.35rem] font-semibold group-hover:text-accent">{item.title}</h2>
              <p className="mt-1.5 text-text-soft">{item.intro}</p>
              <p className="mt-3 text-[0.92rem] font-medium text-accent">{item.count}</p>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-10 max-w-[62ch] text-[0.95rem] text-text-soft">
        Every save keeps the version before it on the server, so a mistake can be put right. Ask whoever looks after the site to restore one.
      </p>
    </>
  );
}

export default function AdminHome() {
  return (
    <>
      <h1 className="font-serif text-[2.4rem] font-semibold leading-tight tracking-[-0.015em]">What would you like to change?</h1>
      <Suspense fallback={<Loading />}>
        <Overview />
      </Suspense>
    </>
  );
}
