'use client';

import { useActionState, useId } from 'react';
import clsx from 'clsx';
import { sendMessage, type ContactState } from '@/app/actions';

const initial: ContactState = { status: 'idle' };

const field =
  'mt-2 w-full rounded-md border bg-deep-2 px-3 text-base text-deep-ink placeholder:text-deep-soft/60 focus-visible:border-aqua aria-[invalid=true]:border-[#f0a58f]';

export function ContactForm() {
  const [state, action, pending] = useActionState(sendMessage, initial);
  const id = useId();
  const err = state.status === 'error' ? state.fieldErrors ?? {} : {};
  const values = state.status === 'error' ? state.values : undefined;

  if (state.status === 'sent') {
    return (
      <div role="status" className="rounded-md border border-aqua/40 bg-deep-2 p-6">
        <p className="font-serif text-2xl">Message sent.</p>
        <p className="mt-2 text-base text-deep-soft">
          Thank you. A reply will come to <span className="text-deep-ink">{state.email}</span>.
        </p>
      </div>
    );
  }

  return (
    <form action={action} noValidate className="grid gap-5 font-sans text-sm" aria-describedby={state.status === 'error' ? `${id}-form` : undefined}>
      {state.status === 'error' && state.message && (
        <p id={`${id}-form`} role="alert" className="rounded-md border border-[#f0a58f]/50 bg-[#f0a58f]/10 px-4 py-3 text-deep-ink">
          {state.message}
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-name`}>Your name</label>
          <input
            id={`${id}-name`}
            name="name"
            autoComplete="name"
            required
            defaultValue={values?.name}
            aria-invalid={Boolean(err.name)}
            aria-describedby={err.name ? `${id}-name-err` : undefined}
            className={clsx(field, 'h-11 border-white/15')}
          />
          {err.name && (
            <p id={`${id}-name-err`} className="mt-1.5 text-[#f6bfae]">
              {err.name}
            </p>
          )}
        </div>
        <div>
          <label htmlFor={`${id}-email`}>Email</label>
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            autoComplete="email"
            required
            defaultValue={values?.email}
            aria-invalid={Boolean(err.email)}
            aria-describedby={err.email ? `${id}-email-err` : undefined}
            className={clsx(field, 'h-11 border-white/15')}
          />
          {err.email && (
            <p id={`${id}-email-err`} className="mt-1.5 text-[#f6bfae]">
              {err.email}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-org`}>
            Organisation <span className="text-deep-soft">(optional)</span>
          </label>
          <input
            id={`${id}-org`}
            name="organisation"
            autoComplete="organization"
            defaultValue={values?.organisation}
            className={clsx(field, 'h-11 border-white/15')}
          />
        </div>
        <div>
          <label htmlFor={`${id}-subject`}>About</label>
          <select id={`${id}-subject`} name="subject" defaultValue={values?.subject ?? 'research'} className={clsx(field, 'h-11 border-white/15')}>
            <option value="research">Research collaboration</option>
            <option value="teaching">Teaching or supervision</option>
            <option value="consulting">Consulting or advisory work</option>
            <option value="media">Media or speaking</option>
            <option value="other">Something else</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor={`${id}-message`}>Message</label>
        <textarea
          id={`${id}-message`}
          name="message"
          rows={6}
          required
          defaultValue={values?.message}
          aria-invalid={Boolean(err.message)}
          aria-describedby={err.message ? `${id}-message-err` : undefined}
          className={clsx(field, 'resize-y border-white/15 py-3 leading-relaxed')}
        />
        {err.message && (
          <p id={`${id}-message-err`} className="mt-1.5 text-[#f6bfae]">
            {err.message}
          </p>
        )}
      </div>

      {/* Honeypot: hidden from people and assistive tech */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${id}-website`}>Website</label>
        <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-12 items-center rounded-full bg-aqua px-6 text-base font-medium text-[#08202a] transition-opacity hover:opacity-90 disabled:cursor-progress disabled:opacity-60"
        >
          {pending ? 'Sending…' : 'Send message'}
        </button>
      </div>
    </form>
  );
}
