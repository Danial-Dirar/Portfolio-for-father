import type { Metadata } from 'next';
import { SectionPage } from '@/components/admin/SectionPage';

export const metadata: Metadata = { title: 'Key figures and research' };

export default function Page() {
  return <SectionPage slug="figures" />;
}
