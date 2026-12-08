'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { fetchLock, unlockKey, type Lock } from '@/lib/editor-lock';
import { GitHubError, REPO } from '@/lib/github';
import { input, primaryButton } from './ui';

const NEW_KEY_URL = 'https://github.com/settings/personal-access-tokens/new';
const link = 'font-medium text-accent underline underline-offset-[3px]';

type Mode = 'password' | 'key';

/**
 * Sign-in with the editor password, which unlocks the site's GitHub key in
 * this browser, or with the GitHub key itself (needed once, to set the
 * password, and again whenever the key is replaced).
 */
export function SignIn({ notice, onSignIn }: { notice?: string; onSignIn: (key: string) => Promise<void> }) {
  // undefined while it loads; null when no password has been set yet.
  const [lock, setLock] = useState<Lock | null | undefined>(undefined);
  const [lockProblem, setLockProblem] = useState<string | null>(null);
  const [chosen, setChosen] = useState<Mode | null>(null);
  const mode: Mode = chosen ?? (lock === null ? 'key' : 'password');

  useEffect(() => {
    let live = true;
    fetchLock().then(
      (found) => live && setLock(found),
      (error: unknown) => {
        if (!live) return;
        setLock(null);
        setLockProblem(error instanceof Error ? error.message : null);
      },
    );
    return () => {
      live = false;
    };
  }, []);

  const withPassword = async (password: string) => {
    if (!lock) throw new Error('No editor password has been set yet. Sign in with the GitHub key.');
    const key = await unlockKey(lock, password);
    try {
      await onSignIn(key);
    } catch (error) {
      if (error instanceof GitHubError && error.status === 401)
        throw new Error(
          'The password is right, but the GitHub key it unlocks no longer works (it ran out or was deleted). Sign in with a new GitHub key, then set the password again.',
        );
      throw error;
    }
  };

  return (
    <main id="main" className="mx-auto grid min-h-dvh max-w-lg content-center px-5 py-16">
      <p className="font-serif text-[1.15rem] font-semibold">Dr Md. Iquebal Hossain</p>
      <h1 className="mt-1 font-serif text-[2.4rem] font-semibold leading-tight tracking-[-0.015em]">Site editor</h1>
      <p className="mt-3 text-text-soft">
        {mode === 'password' ? 'Sign in with the editor password to change the text and photos.' : 'Sign in with the site’s GitHub key to change the text and photos.'}
      </p>

      {notice && (
        <p role="status" className="mt-6 rounded-lg bg-recharge-soft px-4 py-3 text-accent">
          {notice}
        </p>
      )}

      {lock === undefined ? (
        <p role="status" className="mt-8 text-text-soft">
          Loading…
        </p>
      ) : mode === 'password' ? (
        <SecretForm key="password" id="password" label="Password" autoComplete="current-password" empty="Type the password first." pending="Checking the password…" submit={withPassword} />
      ) : (
        <>
          {lock === null && (
            <p className="mt-6 rounded-lg border border-rule px-4 py-3 text-text-soft">
              {lockProblem ?? 'No editor password has been set yet.'} Sign in once with the GitHub key; then you can choose a password under <strong className="text-text">Password</strong>.
            </p>
          )}
          <SecretForm
            key="key"
            id="key"
            label="GitHub key"
            hint={
              <>
                It starts with <code className="font-mono text-[0.9em]">github_pat_</code>. It is kept only in this browser.
              </>
            }
            mono
            trim
            autoComplete="off"
            empty="Paste the key first."
            pending="Checking the key…"
            submit={onSignIn}
          />
        </>
      )}

      {lock && (
        <button type="button" onClick={() => setChosen(mode === 'password' ? 'key' : 'password')} className={`mt-6 justify-self-center rounded-md px-2 py-1.5 ${link}`}>
          {mode === 'password' ? 'Sign in with the GitHub key instead' : 'Sign in with the password instead'}
        </button>
      )}

      {mode === 'key' && lock !== undefined && (
        <details className="mt-10 rounded-xl border border-rule p-5">
          <summary className="cursor-pointer font-medium">How to make a key (once per key)</summary>
          <ol className="mt-4 grid list-decimal gap-2.5 pl-5 text-[0.98rem] text-text-soft">
            <li>
              Sign in to GitHub as <strong className="text-text">{REPO.owner}</strong> and open{' '}
              <a href={NEW_KEY_URL} target="_blank" rel="noreferrer" className={link}>
                New fine-grained token<span className="sr-only"> (opens in a new tab)</span>
              </a>
              .
            </li>
            <li>
              Token name: <strong className="text-text">Site editor</strong>. Expiration: the longest time offered.
            </li>
            <li>
              Repository access: <strong className="text-text">Only select repositories</strong>, then choose <strong className="text-text">{REPO.name}</strong>.
            </li>
            <li>
              Permissions: add <strong className="text-text">Contents</strong> and set it to <strong className="text-text">Read and write</strong>.
            </li>
            <li>Press Generate token, copy it, and paste it above. GitHub shows it only once.</li>
          </ol>
          <p className="mt-4 text-[0.95rem] text-text-soft">Anyone with the key can change the site. Do not share it, and sign out on computers other people use.</p>
        </details>
      )}
    </main>
  );
}

/** One secret field (password or key) with Show/Hide, its error, and the sign-in button. */
function SecretForm({
  id,
  label,
  hint,
  mono = false,
  trim = false,
  autoComplete,
  empty,
  pending: pendingText,
  submit,
}: {
  id: string;
  label: string;
  hint?: ReactNode;
  mono?: boolean;
  trim?: boolean;
  autoComplete: string;
  empty: string;
  pending: string;
  submit: (value: string) => Promise<void>;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [show, setShow] = useState(false);
  const describedBy = [hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined;

  return (
    <form
      className="mt-8 grid gap-5"
      onSubmit={async (e) => {
        e.preventDefault();
        const raw = String(new FormData(e.currentTarget).get(id) ?? '');
        const value = trim ? raw.trim() : raw;
        if (!value) return setError(empty);
        setPending(true);
        setError(null);
        try {
          await submit(value);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Sign-in failed. Try again.');
          setPending(false);
        }
      }}
    >
      <div>
        <label htmlFor={id} className="block font-medium">
          {label}
        </label>
        {hint && (
          <p id={`${id}-hint`} className="mt-0.5 text-[0.95rem] text-text-soft">
            {hint}
          </p>
        )}
        <div className="relative mt-1.5">
          <input
            id={id}
            name={id}
            type={show ? 'text' : 'password'}
            autoComplete={autoComplete}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            required
            autoFocus
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={`${input} pr-24 ${mono ? 'font-mono text-[0.95rem]' : ''}`}
          />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute inset-y-1 right-1 rounded-md px-3 text-[0.95rem] font-medium text-text-soft hover:bg-surface-2 hover:text-text"
          >
            {show ? 'Hide' : 'Show'}
          </button>
        </div>
        {error && (
          <p id={`${id}-error`} role="alert" className="mt-2 font-medium text-[#b42318]">
            {error}
          </p>
        )}
      </div>
      <button type="submit" className={`${primaryButton} w-full`} disabled={pending}>
        {pending ? pendingText : 'Sign in'}
      </button>
    </form>
  );
}
