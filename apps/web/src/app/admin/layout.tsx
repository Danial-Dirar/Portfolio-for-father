import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { default: 'Site editor', template: '%s — Site editor' },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<'/admin'>) {
  return <div className="min-h-dvh bg-white">{children}</div>;
}
