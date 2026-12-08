import type { Metadata } from 'next';
import { SectionPage } from '@/components/admin/SectionPage';

export const metadata: Metadata = { title: 'Career' };

export default function Page() {
  return <SectionPage slug="career" />;
}
