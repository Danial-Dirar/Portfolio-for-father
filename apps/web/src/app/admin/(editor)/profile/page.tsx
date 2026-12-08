import type { Metadata } from 'next';
import { SectionPage } from '@/components/admin/SectionPage';

export const metadata: Metadata = { title: 'Profile' };

export default function Page() {
  return <SectionPage slug="profile" />;
}
