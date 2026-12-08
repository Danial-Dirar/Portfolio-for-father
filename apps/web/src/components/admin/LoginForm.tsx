'use client';

import { useActionState, useState } from 'react';
import { signIn, type LoginState } from '@/app/admin/actions';
import { input, primaryButton } from './ui';

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, {});
  const [show, setShow] = useState(false);

  return (
    <form action={action} className="mt-8 grid gap-5">
      <input type="hidden" name="next" value={next} />
      {/* Lets password managers file the password under a name. */}
      <input type="text" name="username" autoComplete="username" value="admin" readOnly hidden />
      <div>
        <label htmlFor="password" className="block font-medium">
          Password
        </label>
        <div className="relative mt-1.5">
          <input
            id="password"
            name="password"
            type={show ? 'text' : 'password'}
            autoComplete="current-password"
            required
            autoFocus
            aria-invalid={state.error ? true : undefined}
            aria-describedby={state.error ? 'password-error' : undefined}
            className={`${input} pr-24`}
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
        {state.error && (
          <p id="password-error" role="alert" className="mt-2 font-medium text-[#b42318]">
            {state.error}
          </p>
        )}
      </div>
      <button type="submit" className={`${primaryButton} w-full`} disabled={pending}>
        {pending ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}
