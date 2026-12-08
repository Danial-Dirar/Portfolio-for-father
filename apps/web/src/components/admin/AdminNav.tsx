'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { sections } from './sections';

const items = [
  { href: '/admin', label: 'Start' },
  ...sections.map((s) => ({ href: `/admin/${s.slug}`, label: s.nav })),
  { href: '/admin/photos', label: 'Photos' },
  { href: '/admin/password', label: 'Password' },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Editor sections" className="-mx-5 overflow-x-auto border-b border-rule px-5 sm:-mx-8 sm:px-8 lg:mx-0 lg:overflow-visible lg:border-0 lg:px-0 lg:pt-10">
      <ul className="flex gap-1 py-2 lg:sticky lg:top-8 lg:flex-col lg:py-0">
        {items.map((item) => {
          const current = pathname.replace(/\/$/, '') === item.href;
          return (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href}
                aria-current={current ? 'page' : undefined}
                className={`block whitespace-nowrap rounded-lg px-3.5 py-2.5 font-medium transition-colors ${
                  current ? 'bg-recharge-soft text-accent' : 'text-text-soft hover:bg-surface-2 hover:text-text'
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
