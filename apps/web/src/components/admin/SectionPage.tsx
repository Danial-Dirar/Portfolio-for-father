import { Suspense } from 'react';
import type { SiteContent } from '@iqh/content';
import { loadContent } from '@/lib/admin';
import Loading from '@/app/admin/loading';
import { SectionEditor } from './SectionEditor';
import { sectionBySlug } from './sections';

async function Editor({ slug }: { slug: string }) {
  const def = sectionBySlug(slug)!;
  const { content, version } = await loadContent(`/admin/${slug}`);
  const initial = Object.fromEntries(def.keys.map((k) => [k, content[k]])) as Partial<SiteContent>;
  return <SectionEditor slug={slug} initial={initial} version={version} />;
}

/** One editor page: its heading renders at once, the form streams in when the content arrives. */
export function SectionPage({ slug }: { slug: string }) {
  const def = sectionBySlug(slug)!;
  return (
    <>
      <h1 className="font-serif text-[2.4rem] font-semibold leading-tight tracking-[-0.015em]">{def.title}</h1>
      <p className="mb-10 mt-3 max-w-[62ch] text-[1.05rem] text-text-soft">{def.intro}</p>
      <Suspense fallback={<Loading />}>
        <Editor slug={slug} />
      </Suspense>
    </>
  );
}
