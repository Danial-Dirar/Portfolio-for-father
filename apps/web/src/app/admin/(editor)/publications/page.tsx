import type { Metadata } from 'next';
import { SectionPage } from '@/components/admin/SectionPage';

export const metadata: Metadata = { title: 'Publications' };

export default function Page() {
  return <SectionPage slug="publications" />;
}
