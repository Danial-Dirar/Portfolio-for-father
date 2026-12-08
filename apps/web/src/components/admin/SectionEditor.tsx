'use client';

import Link from 'next/link';
import { useEffect, useEffectEvent, useRef, useState, useTransition } from 'react';
import type { SiteContent } from '@iqh/content';
import type { ContentIssue } from '@iqh/content';
import { useAdmin } from './AdminProvider';
import { EditorCtx, Fields, describePath, getIn, pathId, pathKey, setIn, type Path } from './fields';
import { sectionBySlug } from './sections';
import { button, primaryButton } from './ui';

type Status = { tone: 'ok' | 'error' | 'info'; text: string; undo?: () => void; link?: boolean; reload?: boolean };

const time = (iso: string) => new Date(iso).toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true });

/** Opens every <details> around a field and moves focus to it. */
function reveal(path: Path) {
  let el: HTMLElement | null = null;
  for (let n = path.length; n > 0 && !el; n--) el = document.getElementById(pathId(path.slice(0, n)));
  if (!el) return;
  for (let p: HTMLElement | null = el; p; p = p.parentElement) if (p instanceof HTMLDetailsElement) p.open = true;
  const target = el.matches('input, textarea, select, details') ? el : (el.querySelector<HTMLElement>('input, textarea, select, summary') ?? el);
  target.scrollIntoView({ block: 'center' });
  (target instanceof HTMLDetailsElement ? target.querySelector('summary') : target)?.focus({ preventScroll: true });
}

export function SectionEditor({ slug, initial }: { slug: string; initial: Partial<SiteContent> }) {
  const def = sectionBySlug(slug)!;
  const { save: saveToGitHub, reload } = useAdmin();
  const [value, setValue] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [issues, setIssues] = useState<ContentIssue[]>([]);
  const [status, setStatus] = useState<Status | null>(null);
  const [pending, startTransition] = useTransition();
  const summaryRef = useRef<HTMLDivElement>(null);

  const dirty = JSON.stringify(value) !== JSON.stringify(saved);
  const errors: Record<string, string> = Object.fromEntries(issues.map((i) => [pathKey(i.path), i.message]));

  // The React Compiler keeps these stable, so list items that did not change skip re-rendering.
  const update = (path: Path, fn: (old: unknown) => unknown) => {
    setValue((v) => setIn(v, path, fn(getIn(v, path))));
    setStatus(null);
  };
  const announce = (text: string, undo?: () => void) => setStatus({ tone: 'info', text, undo });
  const ctx = { update, errors, announce };

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const save = () => {
    if (pending) return;
    startTransition(async () => {
      const result = await saveToGitHub(value, { message: `Edit ${def.title} in the site editor` });
      if (result.ok) {
        setSaved(value);
        setIssues([]);
        setStatus({ tone: 'ok', text: `Saved at ${time(result.savedAt)}. The site shows it in about a minute.`, link: true });
        return;
      }
      setIssues(result.issues ?? []);
      setStatus({ tone: 'error', text: result.message, reload: result.reason === 'conflict' });
      if (result.issues?.length) requestAnimationFrame(() => summaryRef.current?.focus());
    });
  };

  // Ctrl+S or Cmd+S saves.
  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      if (dirty) save();
    }
  });
  useEffect(() => {
    const listener = (e: KeyboardEvent) => onKey(e);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  const discard = () => {
    if (!window.confirm('Throw away the changes you have not saved?')) return;
    setValue(saved);
    setIssues([]);
    setStatus({ tone: 'info', text: 'Changes thrown away. This page shows what is saved.' });
  };

  return (
    <EditorCtx.Provider value={ctx}>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        {issues.length > 0 && (
          <div ref={summaryRef} tabIndex={-1} role="alert" className="mb-10 rounded-2xl border-2 border-[#b42318] bg-[#fdf3f2] p-5 sm:p-6">
            <h2 className="font-serif text-[1.35rem] font-semibold">
              {issues.length === 1 ? 'One thing needs fixing' : `${issues.length} things need fixing`} before this can be saved
            </h2>
            <ul className="mt-3 grid gap-2">
              {issues.slice(0, 12).map((issue) => (
                <li key={pathKey(issue.path)}>
                  <button type="button" onClick={() => reveal(issue.path)} className="text-left underline decoration-[#b42318]/40 underline-offset-[3px] hover:decoration-[#b42318]">
                    <span className="font-medium">{(describePath(def.fields, issue.path) ?? issue.path.map(String)).join(' › ')}</span>: {issue.message}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid gap-12">
          <Fields fields={def.fields} base={[]} value={value} />
        </div>

        <div className="sticky bottom-0 z-10 -mx-5 mt-14 border-t border-rule bg-white/95 px-5 py-3.5 backdrop-blur sm:-mx-8 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p role="status" aria-live="polite" className={`min-w-0 flex-1 text-[0.98rem] ${status?.tone === 'error' ? 'font-medium text-[#b42318]' : status?.tone === 'ok' ? 'text-accent' : 'text-text-soft'}`}>
              {status ? (
                <>
                  {status.text}
                  {status.link && (
                    <>
                      {' '}
                      <Link href="/" target="_blank" className="font-medium underline underline-offset-[3px]">
                        Open the site<span className="sr-only"> (opens in a new tab)</span>
                      </Link>
                    </>
                  )}
                  {status.reload && (
                    <>
                      {' '}
                      <button
                        type="button"
                        className="font-medium underline underline-offset-[3px]"
                        onClick={() => {
                          if (!dirty || window.confirm('Reloading throws away the changes on this page. Copy anything you want to keep first. Reload now?')) void reload();
                        }}
                      >
                        Reload
                      </button>
                    </>
                  )}
                  {status.undo && (
                    <>
                      {' '}
                      <button
                        type="button"
                        className="font-medium text-accent underline underline-offset-[3px]"
                        onClick={() => {
                          status.undo?.();
                          setStatus({ tone: 'info', text: 'Put back.' });
                        }}
                      >
                        Undo
                      </button>
                    </>
                  )}
                </>
              ) : dirty ? (
                'You have changes that are not saved yet.'
              ) : (
                'No changes yet.'
              )}
            </p>
            <div className="flex items-center gap-2">
              {dirty && (
                <button type="button" className={button} onClick={discard} disabled={pending}>
                  Discard changes
                </button>
              )}
              <button type="submit" className={primaryButton} disabled={!dirty || pending}>
                {pending ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </div>
        </div>
      </form>
    </EditorCtx.Provider>
  );
}
