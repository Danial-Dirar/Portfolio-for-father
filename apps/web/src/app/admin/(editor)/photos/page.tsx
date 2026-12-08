import type { Metadata } from 'next';
import { Suspense } from 'react';
import Loading from '../../loading';
import { loadContent } from '@/lib/admin';
import { PhotoManager } from '@/components/admin/PhotoManager';

export const metadata: Metadata = { title: 'Photos' };

async function Photos() {
  const { content, version } = await loadContent('/admin/photos');
  return <PhotoManager stories={content.stories} pagePhotos={content.pagePhotos} portraits={content.portraits} version={version} />;
}

export default function PhotosPage() {
  return (
    <>
      <h1 className="font-serif text-[2.4rem] font-semibold leading-tight tracking-[-0.015em]">Photos</h1>
      <p className="mb-10 mt-3 max-w-[62ch] text-[1.05rem] text-text-soft">Everything on this page is saved as soon as you do it.</p>
      <Suspense fallback={<Loading />}>
        <Photos />
      </Suspense>
    </>
  );
}
