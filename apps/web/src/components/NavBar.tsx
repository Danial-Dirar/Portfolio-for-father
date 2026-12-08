'use client';

import { useEffect, useId, useState } from 'react';
import clsx from 'clsx';

/** Sticky top navigation: underlines the section in view; a disclosure menu on small screens. */
export function NavBar({ name, items }: { name: string; items: { id: string; label: string }[] }) {
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const menuId = useId();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id);
          // Scrolled back above this section (e.g. to the hero): nothing is current.
          else if (e.boundingClientRect.top > 0) setActive((cur) => (cur === e.target.id ? null : cur));
        }
      },
      { rootMargin: '-35% 0px -60% 0px' },
    );
    items.forEach((i) => {
      const el = document.getElementById(i.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [items]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const linkClass = (id: string) =>
    clsx(
      'relative py-2 text-[0.95rem] transition-colors',
      active === id ? 'text-[#0a6b4c]' : 'text-[#3c4a59] hover:text-[#13243a]',
      "after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:origin-left after:bg-[#0a6b4c] after:transition-transform after:content-['']",
      active === id ? 'after:scale-x-100' : 'after:scale-x-0',
    );

  return (
    <header className="sticky top-0 z-50 border-b border-[#dfe5e2] bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
        <a href="#top" className="font-serif text-[1.15rem] font-semibold tracking-[-0.01em] text-[#13243a]">
          {name}
        </a>
        <nav aria-label="Sections" className="hidden items-center gap-7 lg:flex">
          {items.map((i) => (
            <a key={i.id} href={`#${i.id}`} aria-current={active === i.id ? 'location' : undefined} className={linkClass(i.id)}>
              {i.label}
            </a>
          ))}
          <a
            href="/cv"
            className="inline-flex h-10 items-center rounded-full border border-[#13243a] px-5 text-[0.95rem] font-medium text-[#13243a] transition-colors hover:bg-[#13243a] hover:text-white"
          >
            CV
          </a>
          <a
            href="#contact"
            className="-ml-4 inline-flex h-10 items-center rounded-full bg-[#0a6b4c] px-5 text-[0.95rem] font-medium text-white transition-colors hover:bg-[#085a40]"
          >
            Contact
          </a>
        </nav>
        <button
          type="button"
          className="inline-flex h-10 items-center gap-2 rounded-full border border-[#cfd8d4] px-4 text-[0.95rem] lg:hidden"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
      <nav
        id={menuId}
        aria-label="Sections"
        hidden={!open}
        className="border-t border-[#dfe5e2] bg-white px-5 pb-5 pt-2 sm:px-8 lg:hidden"
      >
        <ul className="grid gap-1">
          {[...items, { id: 'contact', label: 'Contact' }].map((i) => (
            <li key={i.id}>
              <a
                href={`#${i.id}`}
                onClick={() => setOpen(false)}
                className={clsx('block rounded-lg px-3 py-2.5 text-[1.05rem]', active === i.id ? 'bg-[#e5f2ec] text-[#0a6b4c]' : 'text-[#13243a]')}
              >
                {i.label}
              </a>
            </li>
          ))}
          <li>
            <a href="/cv" className="block rounded-lg px-3 py-2.5 text-[1.05rem] text-[#13243a]">
              CV
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
