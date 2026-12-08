'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { AdminNav } from './AdminNav';
import { useAdmin } from './AdminProvider';
import { button } from './ui';

/** The editor's header (open the site, sign out) and section navigation around each page. */
export function EditorFrame({ children }: { children: ReactNode }) {
  const { signOut } = useAdmin();
  return (
    <>
      <header className="border-b border-rule">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-8">
          <Link href="/admin" className="font-serif text-[1.2rem] font-semibold">
            Site editor
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/" target="_blank" className="rounded-full px-4 py-2 font-medium text-accent underline-offset-[3px] hover:underline">
              Open the site<span className="sr-only"> (opens in a new tab)</span>
            </Link>
            <button type="button" className={button} onClick={signOut}>
              Sign out
            </button>
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl gap-8 px-5 sm:px-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-14">
        <AdminNav />
        <main id="main" className="min-w-0 pb-10 pt-2 lg:pt-10">
          {children}
        </main>
      </div>
    </>
  );
}
