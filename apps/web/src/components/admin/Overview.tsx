'use client';

import Link from 'next/link';
import { REPO } from '@/lib/github';
import { useAdmin } from './AdminProvider';
import { sections } from './sections';

const when = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Dhaka' });

/** The start page: one card per part of the site, with what is in it now. */
export function Overview() {
  const { doc, hasPassword } = useAdmin();
  const { content } = doc;
  const photos = content.stories.reduce((n, s) => n + s.photos.length, 0);
  const counts: Record<string, string> = {
    profile: `${content.profile.summary.length} About paragraphs, ${content.profile.links.length} links`,
    figures: `${content.rechargeSteps.length} research steps, citations from ${content.citationsByYear[0]?.year} to ${content.citationsByYear.at(-1)?.year}`,
    career: `${content.career.academic.length + 2} organisations, ${content.career.training.length} training courses`,
    publications: `${content.publications.length} publications`,
  };
  const items = [
    ...sections.map((s) => ({ href: `/admin/${s.slug}`, title: s.title, intro: s.intro, count: counts[s.slug] })),
    { href: '/admin/photos', title: 'Photos', intro: 'Upload, replace and delete photos, and edit their captions.', count: `${photos} photos in ${content.stories.length} albums` },
  ];

  return (
    <>
      {!hasPassword && (
        <p className="mt-6 max-w-[62ch] rounded-xl border border-accent/40 bg-recharge-soft px-5 py-4">
          No editor password is set yet, so other devices need the GitHub key.{' '}
          <Link href="/admin/password" className="font-medium text-accent underline underline-offset-[3px]">
            Set a password
          </Link>{' '}
          to sign in anywhere with just the password.
        </p>
      )}
      <p className="mt-3 max-w-[62ch] text-[1.05rem] text-text-soft">
        A save reaches the public site about a minute later.{doc.savedAt ? ` Last saved ${when(doc.savedAt)} (Dhaka time).` : ''}
      </p>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2">
        {items.map((item) => (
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
        Every save is kept in the site’s{' '}
        <a
          href={`https://github.com/${REPO.owner}/${REPO.name}/commits/${REPO.branch}/packages/content/src/content.json`}
          target="_blank"
          rel="noreferrer"
          className="font-medium text-accent underline underline-offset-[3px]"
        >
          history on GitHub<span className="sr-only"> (opens in a new tab)</span>
        </a>
        , so a mistake can always be put right.
      </p>
    </>
  );
}
