'use client';

import { useState } from 'react';
import { REPO } from '@/lib/github';
import { input, primaryButton } from './ui';

const NEW_KEY_URL = 'https://github.com/settings/personal-access-tokens/new';

/** Sign-in with a GitHub key (a fine-grained personal access token) that may change the site's repository. */
export function SignIn({ notice, onSignIn }: { notice?: string; onSignIn: (key: string) => Promise<void> }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [show, setShow] = useState(false);

  return (
    <main id="main" className="mx-auto grid min-h-dvh max-w-lg content-center px-5 py-16">
      <p className="font-serif text-[1.15rem] font-semibold">Dr Md. Iquebal Hossain</p>
      <h1 className="mt-1 font-serif text-[2.4rem] font-semibold leading-tight tracking-[-0.015em]">Site editor</h1>
      <p className="mt-3 text-text-soft">Sign in with the site’s GitHub key to change the text and photos.</p>

      {notice && (
        <p role="status" className="mt-6 rounded-lg bg-recharge-soft px-4 py-3 text-accent">
          {notice}
        </p>
      )}

      <form
        className="mt-8 grid gap-5"
        onSubmit={async (e) => {
          e.preventDefault();
          const key = String(new FormData(e.currentTarget).get('key') ?? '').trim();
          if (!key) return setError('Paste the key first.');
          setPending(true);
          setError(null);
          try {
            await onSignIn(key);
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Sign-in failed. Try again.');
            setPending(false);
          }
        }}
      >
        <div>
          <label htmlFor="key" className="block font-medium">
            GitHub key
          </label>
          <p id="key-hint" className="mt-0.5 text-[0.95rem] text-text-soft">
            It starts with <code className="font-mono text-[0.9em]">github_pat_</code>. It is kept only in this browser.
          </p>
          <div className="relative mt-1.5">
            <input
              id="key"
              name="key"
              type={show ? 'text' : 'password'}
              autoComplete="current-password"
              spellCheck={false}
              required
              autoFocus
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'key-hint key-error' : 'key-hint'}
              className={`${input} pr-24 font-mono text-[0.95rem]`}
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              aria-pressed={show}
              className="absolute inset-y-1 right-1 rounded-md px-3 text-[0.95rem] font-medium text-text-soft hover:bg-surface-2 hover:text-text"
            >
              {show ? 'Hide' : 'Show'}
            </button>
          </div>
          {error && (
            <p id="key-error" role="alert" className="mt-2 font-medium text-[#b42318]">
              {error}
            </p>
          )}
        </div>
        <button type="submit" className={`${primaryButton} w-full`} disabled={pending}>
          {pending ? 'Checking the key…' : 'Sign in'}
        </button>
      </form>

      <details className="mt-10 rounded-xl border border-rule p-5">
        <summary className="cursor-pointer font-medium">How to make a key (once per key)</summary>
        <ol className="mt-4 grid list-decimal gap-2.5 pl-5 text-[0.98rem] text-text-soft">
          <li>
            Sign in to GitHub as <strong className="text-text">{REPO.owner}</strong> and open{' '}
            <a href={NEW_KEY_URL} target="_blank" rel="noreferrer" className="font-medium text-accent underline underline-offset-[3px]">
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
          <li>Press Generate token, copy it, and paste it above. GitHub shows it only once, so keep a copy somewhere safe.</li>
        </ol>
        <p className="mt-4 text-[0.95rem] text-text-soft">Anyone with the key can change the site. Do not share it, and sign out on computers other people use.</p>
      </details>
    </main>
  );
}
