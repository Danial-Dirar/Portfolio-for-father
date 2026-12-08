'use client';

import { createContext, use, useEffect, useRef, useState, type ReactNode } from 'react';
import { siteContentSchema, toIssues, type SiteContent } from '@iqh/content';
import { lockKey, LOCK_FILE } from '@/lib/editor-lock';
import { checkAccess, commitContent, fileExists, GitHubError, putTextFile, readContent, toSaveError, type ContentDoc, type NewFile, type SaveResult } from '@/lib/github';
import { SignIn } from './SignIn';
import { button } from './ui';

/*
  Holds the GitHub key and the content for every admin page. Until a key is
  stored in this browser it shows the sign-in screen instead of the editor.
*/

const KEY = 'iqh-admin-github-key';

interface Admin {
  doc: ContentDoc;
  /** Changes on each reload (not on each save), so editors can start over from fresh content. */
  loadId: number;
  /** Whether an editor password is set, so other devices can sign in with it. */
  hasPassword: boolean;
  setPassword: (password: string) => Promise<SaveResult>;
  save: (changes: Partial<SiteContent>, options: { message: string; files?: NewFile[] }) => Promise<SaveResult>;
  reload: () => Promise<void>;
  signOut: () => void;
}

const AdminCtx = createContext<Admin | null>(null);

export function useAdmin() {
  const admin = use(AdminCtx);
  if (!admin) throw new Error('useAdmin needs <AdminProvider>');
  return admin;
}

type State =
  | { phase: 'checking' }
  | { phase: 'signed-out'; notice?: string }
  | { phase: 'error'; message: string }
  | { phase: 'ready'; doc: ContentDoc; loadId: number; hasPassword: boolean };

export function AdminProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ phase: 'checking' });
  const token = useRef<string | null>(null);
  // The latest content, so a save always builds on the one before it.
  const latest = useRef<ContentDoc | null>(null);

  const load = async (notice?: string) => {
    const key = token.current;
    if (!key) {
      setState({ phase: 'signed-out', notice });
      return;
    }
    try {
      const [doc, hasPassword] = await Promise.all([readContent(key), fileExists(key, LOCK_FILE)]);
      latest.current = doc;
      setState((s) => ({ phase: 'ready', doc, hasPassword, loadId: (s.phase === 'ready' ? s.loadId : 0) + 1 }));
    } catch (error) {
      if (error instanceof GitHubError && (error.status === 401 || error.status === 404)) {
        localStorage.removeItem(KEY);
        token.current = null;
        setState({ phase: 'signed-out', notice: 'GitHub no longer accepts the saved key (it may have run out). Sign in with a new key.' });
      } else {
        setState({ phase: 'error', message: error instanceof Error ? error.message : 'The content could not be loaded.' });
      }
    }
  };

  useEffect(() => {
    token.current = localStorage.getItem(KEY);
    void load();
  }, []);

  const signIn = async (key: string) => {
    await checkAccess(key);
    localStorage.setItem(KEY, key);
    token.current = key;
    await load();
  };

  const signOut = () => {
    localStorage.removeItem(KEY);
    token.current = null;
    latest.current = null;
    setState({ phase: 'signed-out', notice: 'You are signed out. The key is no longer kept in this browser.' });
  };

  const save: Admin['save'] = async (changes, { message, files = [] }) => {
    const doc = latest.current;
    const key = token.current;
    if (!doc || !key) return { ok: false, reason: 'signed-out', message: 'You are signed out. Sign in again, then save.' };
    const parsed = siteContentSchema.safeParse({ ...doc.content, ...changes });
    if (!parsed.success) return { ok: false, reason: 'invalid', message: 'Some fields need fixing before this can be saved.', issues: toIssues(parsed.error) };
    try {
      const next = { ...(await commitContent(key, doc, parsed.data, files, message)), content: parsed.data };
      latest.current = next;
      setState((s) => (s.phase === 'ready' ? { ...s, doc: next } : s));
      return { ok: true, savedAt: next.savedAt };
    } catch (error) {
      return toSaveError(error);
    }
  };

  const setPassword: Admin['setPassword'] = async (password) => {
    const key = token.current;
    if (!key) return { ok: false, reason: 'signed-out', message: 'You are signed out. Sign in again, then set the password.' };
    try {
      const lock = await lockKey(key, password);
      await putTextFile(key, LOCK_FILE, `${JSON.stringify(lock, null, 2)}\n`, 'Set the editor password');
      setState((s) => (s.phase === 'ready' ? { ...s, hasPassword: true } : s));
      return { ok: true, savedAt: new Date().toISOString() };
    } catch (error) {
      return toSaveError(error);
    }
  };

  if (state.phase === 'checking')
    return (
      <p role="status" className="px-5 py-24 text-center text-text-soft">
        Loading the site editor…
      </p>
    );
  if (state.phase === 'signed-out') return <SignIn notice={state.notice} onSignIn={signIn} />;
  if (state.phase === 'error')
    return (
      <div role="alert" className="mx-auto max-w-md px-5 py-24">
        <h1 className="font-serif text-[1.8rem] font-semibold">The editor could not load</h1>
        <p className="mt-3 text-text-soft">{state.message}</p>
        <div className="mt-6 flex gap-2">
          <button type="button" className={button} onClick={() => void load()}>
            Try again
          </button>
          <button type="button" className={button} onClick={signOut}>
            Sign out
          </button>
        </div>
      </div>
    );

  return <AdminCtx value={{ doc: state.doc, loadId: state.loadId, hasPassword: state.hasPassword, setPassword, save, reload: () => load(), signOut }}>{children}</AdminCtx>;
}
