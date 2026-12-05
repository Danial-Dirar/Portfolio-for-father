'use client';

import { useDeferredValue, useEffect, useId, useMemo, useState } from 'react';
import clsx from 'clsx';
import type { Publication, PublicationKind, Topic } from '@iqh/content';
import { PublicationItem } from './PublicationItem';

const KINDS: { value: PublicationKind | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'journal', label: 'Journal articles' },
  { value: 'chapter', label: 'Book chapters' },
  { value: 'conference', label: 'Conference papers' },
  { value: 'report', label: 'Reports' },
  { value: 'poster', label: 'Posters' },
];

const TOPICS: Topic[] = [
  'Managed aquifer recharge',
  'Groundwater',
  'Irrigation',
  'Water management',
  'Water quality',
  'Machine learning',
  'Remote sensing',
  'Materials',
];

type Status = 'idle' | 'loading' | 'offline';

function filterLocally(items: Publication[], q: string, kind: string, topic: string) {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  return items.filter(
    (p) =>
      (kind === 'all' || p.kind === kind) &&
      (topic === 'all' || p.topics.includes(topic as Topic)) &&
      terms.every((t) => [p.title, p.authors, p.venue, p.details ?? '', String(p.year), ...p.topics].join(' ').toLowerCase().includes(t)),
  );
}

/**
 * Search and filters run on the NestJS API (/api/publications). If the API
 * cannot be reached, the same filtering runs in the browser on the list that
 * was rendered with the page, and the reader is told.
 */
export function PublicationExplorer({ initial }: { initial: Publication[] }) {
  const [q, setQ] = useState('');
  const [kind, setKind] = useState<PublicationKind | 'all'>('all');
  const [topic, setTopic] = useState<Topic | 'all'>('all');
  const [results, setResults] = useState(initial);
  const [fetchStatus, setStatus] = useState<Status>('idle');
  const deferredQ = useDeferredValue(q);
  const searchId = useId();
  const topicId = useId();

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: initial.length };
    for (const p of initial) c[p.kind] = (c[p.kind] ?? 0) + 1;
    return c;
  }, [initial]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (deferredQ.trim()) params.set('q', deferredQ.trim());
    if (kind !== 'all') params.set('kind', kind);
    if (topic !== 'all') params.set('topic', topic);
    // With no filters the page shows `initial` directly (derived below), so there is nothing to fetch.
    if ([...params.keys()].length === 0) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setStatus('loading');
      try {
        const res = await fetch(`/api/publications?${params}`, { signal: controller.signal });
        if (!res.ok) throw new Error(String(res.status));
        const data: { items: Publication[] } = await res.json();
        setResults(data.items);
        setStatus('idle');
      } catch (error) {
        if ((error as Error).name === 'AbortError') return;
        setResults(filterLocally(initial, deferredQ, kind, topic));
        setStatus('offline');
      }
    }, 220);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [deferredQ, kind, topic, initial]);

  const filtered = q.trim() !== '' || kind !== 'all' || topic !== 'all';
  const items = filtered ? results : initial;
  const status: Status = filtered ? fetchStatus : 'idle';

  const byYear = useMemo(() => {
    const groups = new Map<number, Publication[]>();
    for (const p of items) groups.set(p.year, [...(groups.get(p.year) ?? []), p]);
    return [...groups.entries()];
  }, [items]);

  const clear = () => {
    setQ('');
    setKind('all');
    setTopic('all');
  };

  return (
    <div>
      <div className="grid gap-4 border-y border-rule py-5 font-sans text-sm lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,16rem)]">
          <div>
            <label htmlFor={searchId} className="block text-text-soft">
              Search titles, co-authors and venues
            </label>
            <input
              id={searchId}
              type="search"
              name="q"
              autoComplete="off"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="e.g. recharge, Bari, Applied Water Science"
              className="mt-2 h-11 w-full rounded-md border border-rule bg-surface px-3 text-base text-text placeholder:text-text-soft/70 focus-visible:border-accent"
            />
          </div>
          <div>
            <label htmlFor={topicId} className="block text-text-soft">
              Topic
            </label>
            <select
              id={topicId}
              value={topic}
              onChange={(e) => setTopic(e.target.value as Topic | 'all')}
              className="mt-2 h-11 w-full rounded-md border border-rule bg-surface px-3 text-base text-text"
            >
              <option value="all">All topics</option>
              {TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <fieldset className="mt-5 font-sans text-sm">
        <legend className="visually-hidden">Type of publication</legend>
        <div className="flex flex-wrap gap-2">
          {KINDS.map((k) => (
            <label
              key={k.value}
              className={clsx(
                'inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border px-4 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent',
                kind === k.value ? 'border-text bg-text text-surface' : 'border-rule hover:border-text/60',
              )}
            >
              <input type="radio" name="kind" value={k.value} checked={kind === k.value} onChange={() => setKind(k.value)} className="sr-only" />
              {k.label}
              <span className={clsx('figures', kind === k.value ? 'text-surface/70' : 'text-text-soft')}>{counts[k.value] ?? 0}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div role="status" aria-live="polite" className="mt-6 min-h-6 font-sans text-sm text-text-soft">
        {status === 'loading'
          ? 'Searching…'
          : filtered
            ? `${items.length} of ${initial.length} publications`
            : `${initial.length} publications, newest first`}
        {status === 'offline' && <span className="block text-clay">Live search is unavailable, so these results were filtered in your browser.</span>}
      </div>

      <div aria-busy={status === 'loading'} className={clsx('transition-opacity', status === 'loading' && 'opacity-60')}>
        {items.length === 0 ? (
          <div className="py-16">
            <p className="text-lg">No publications match {q.trim() ? <>“{q.trim()}”</> : 'these filters'}.</p>
            <button type="button" onClick={clear} className="mt-4 font-sans text-sm text-accent-text underline underline-offset-4">
              Clear search and filters
            </button>
          </div>
        ) : (
          byYear.map(([year, pubs]) => (
            <section key={year} aria-labelledby={`y-${year}`} className="grid gap-x-10 border-t border-rule md:grid-cols-[7rem_minmax(0,1fr)]">
              <h3 id={`y-${year}`} className="figures display pt-5 text-[2.2rem] text-text-soft md:sticky md:top-20 md:self-start">
                {year}
              </h3>
              <div className="divide-y divide-rule/70">
                {pubs.map((p) => (
                  <PublicationItem key={p.id} pub={p} />
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
