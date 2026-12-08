'use client';

import type { SiteContent } from '@iqh/content';
import { useAdmin } from './AdminProvider';
import { SectionEditor } from './SectionEditor';
import { sectionBySlug } from './sections';

/** One editor page: the form for one part of the site, filled from the content as it is on GitHub. */
export function SectionPage({ slug }: { slug: string }) {
  const { doc, loadId } = useAdmin();
  const def = sectionBySlug(slug)!;
  const initial = Object.fromEntries(def.keys.map((k) => [k, doc.content[k]])) as Partial<SiteContent>;
  return (
    <>
      <h1 className="font-serif text-[2.4rem] font-semibold leading-tight tracking-[-0.015em]">{def.title}</h1>
      <p className="mb-10 mt-3 max-w-[62ch] text-[1.05rem] text-text-soft">{def.intro}</p>
      {/* A reload (after a conflict) starts the form over from fresh content; a save does not. */}
      <SectionEditor key={loadId} slug={slug} initial={initial} />
    </>
  );
}
