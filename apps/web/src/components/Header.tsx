'use client';

import { useEffect, useId, useState } from 'react';
import clsx from 'clsx';

const NAV = [
  { href: '#research', label: 'Research' },
  { href: '#publications', label: 'Publications' },
  { href: '#career', label: 'Career' },
  { href: '#archive', label: 'Field archive' },
  { href: '#teaching', label: 'Teaching' },
  { href: '#contact', label: 'Contact' },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuId = useId();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header
      className={clsx(
        'fixed inset-x-0 top-0 z-50 font-sans transition-[background-color,box-shadow] duration-300',
        scrolled || open ? 'bg-surface/92 shadow-[0_1px_0_var(--rule)] backdrop-blur-md' : 'bg-transparent',
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-6 px-4 sm:px-8">
        <a href="#top" className="font-serif text-lg leading-none tracking-tight" onClick={() => setOpen(false)}>
          Iquebal Hossain
        </a>

        <nav aria-label="Sections" className="hidden lg:block">
          <ul className="flex items-center gap-7 text-sm">
            {NAV.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="text-text-soft underline-offset-4 transition-colors hover:text-text hover:underline">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          className="-mr-2 inline-flex h-11 items-center gap-2 px-2 text-sm lg:hidden"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((v) => !v)}
        >
          <span>{open ? 'Close' : 'Menu'}</span>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5">
            {open ? <path d="M4 4l10 10M14 4L4 14" /> : <path d="M2 6h14M2 12h14" />}
          </svg>
        </button>
      </div>

      <nav id={menuId} aria-label="Sections" hidden={!open} className="border-t border-rule lg:hidden">
        <ul className="mx-auto max-w-[1320px] px-4 py-3 sm:px-8">
          {NAV.map((item) => (
            <li key={item.href}>
              <a href={item.href} className="block py-3 font-serif text-xl" onClick={() => setOpen(false)}>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
