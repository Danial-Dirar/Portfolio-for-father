'use client';

import { useEffect, useState } from 'react';
import clsx from 'clsx';

export type TocItem = { id: string; label: string };

/** Table of contents that marks the section currently being read. */
export function MonographNav({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: '-30% 0px -60% 0px' },
    );
    items.forEach((i) => {
      const el = document.getElementById(i.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav aria-label="Contents">
      <ul className="space-y-1">
        {items.map((i) => (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              aria-current={active === i.id ? 'location' : undefined}
              className={clsx(
                'relative block py-1.5 pl-4 transition-colors',
                active === i.id ? 'text-[#16212b]' : 'text-[#6a7480] hover:text-[#16212b]',
              )}
            >
              <span
                aria-hidden="true"
                className={clsx('absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 transition-colors', active === i.id ? 'bg-[#1a5fb4]' : 'bg-transparent')}
              />
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
