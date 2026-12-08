'use client';

import { useState } from 'react';
import { MIN_PASSWORD } from '@/lib/editor-lock';
import { useAdmin } from './AdminProvider';
import { input, primaryButton } from './ui';

type Status = { kind: 'idle' } | { kind: 'saving' } | { kind: 'saved' } | { kind: 'error'; message: string; field?: 'password' | 'repeat' };

/** Sets or changes the editor password, which unlocks the site's GitHub key on any device. */
export function PasswordForm() {
  const { hasPassword, setPassword } = useAdmin();
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [show, setShow] = useState(false);
  const fieldError = status.kind === 'error' ? status.field : undefined;

  return (
    <>
      <p className="max-w-[62ch] text-[1.05rem] text-text-soft">
        {hasPassword
          ? 'A password is set. You can choose a new one here; the sign-in page uses it about a minute after you save.'
          : 'No password is set yet. Choose one, and from then on you can sign in with it on any phone or computer.'}
      </p>
      <form
        className="mt-8 grid max-w-md gap-5"
        noValidate
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const data = new FormData(form);
          const password = String(data.get('new-password') ?? '');
          const repeat = String(data.get('repeat-password') ?? '');
          if (password.length < MIN_PASSWORD) return setStatus({ kind: 'error', field: 'password', message: `Use at least ${MIN_PASSWORD} characters.` });
          if (password !== repeat) return setStatus({ kind: 'error', field: 'repeat', message: 'The two passwords are not the same. Type them again.' });
          setStatus({ kind: 'saving' });
          const result = await setPassword(password);
          if (result.ok) {
            form.reset();
            setStatus({ kind: 'saved' });
          } else setStatus({ kind: 'error', message: result.message });
        }}
      >
        <div>
          <label htmlFor="new-password" className="block font-medium">
            New password
          </label>
          <p id="new-password-hint" className="mt-0.5 text-[0.95rem] text-text-soft">
            At least {MIN_PASSWORD} characters. A short sentence is easy to remember and hard to guess.
          </p>
          <input
            id="new-password"
            name="new-password"
            type={show ? 'text' : 'password'}
            autoComplete="new-password"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            aria-invalid={fieldError === 'password' ? true : undefined}
            aria-describedby={fieldError === 'password' ? 'new-password-hint password-error' : 'new-password-hint'}
            className={`${input} mt-1.5`}
          />
        </div>
        <div>
          <label htmlFor="repeat-password" className="block font-medium">
            Type it again
          </label>
          <input
            id="repeat-password"
            name="repeat-password"
            type={show ? 'text' : 'password'}
            autoComplete="new-password"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            aria-invalid={fieldError === 'repeat' ? true : undefined}
            aria-describedby={fieldError === 'repeat' ? 'password-error' : undefined}
            className={`${input} mt-1.5`}
          />
        </div>
        <label className="flex items-center gap-2.5 text-text-soft">
          <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} className="size-4 accent-accent" />
          Show the password
        </label>

        {status.kind === 'error' && (
          <p id="password-error" role="alert" className="font-medium text-[#b42318]">
            {status.message}
          </p>
        )}
        <p role="status" className={status.kind === 'saved' ? 'rounded-lg bg-recharge-soft px-4 py-3 text-accent' : 'sr-only'}>
          {status.kind === 'saved' ? 'Password saved. In about a minute it works on any phone or computer. This browser stays signed in.' : ''}
        </p>

        <button type="submit" className={`${primaryButton} justify-self-start`} disabled={status.kind === 'saving'}>
          {status.kind === 'saving' ? 'Saving the password…' : 'Save password'}
        </button>
      </form>

      <div className="mt-12 max-w-[62ch] text-[0.95rem] text-text-soft">
        <h2 className="font-serif text-[1.3rem] font-semibold text-text">How the password works</h2>
        <p className="mt-2">
          The password unlocks the site’s GitHub key in the browser. The key is kept on the site only in locked form, and the password itself is not stored anywhere, so
          nobody can look it up. If you forget it, sign in with the GitHub key and choose a new one.
        </p>
        <p className="mt-2">
          A GitHub key lasts until the date chosen when it was made. When it runs out, make a new key, sign in with it, and save the password here again (the same
          password is fine).
        </p>
        <p className="mt-2">
          If someone else may know the password, changing it here is not enough: the site’s history keeps the old locked key, which the old password still opens.
          Delete the key on GitHub, make a new one, sign in with it, and then choose a new password.
        </p>
      </div>
    </>
  );
}
