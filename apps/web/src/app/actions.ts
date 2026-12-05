'use server';

import { headers } from 'next/headers';
import { clientIpFromChain } from '@/lib/client-ip';

type Field = 'name' | 'email' | 'organisation' | 'subject' | 'message';

export type ContactState =
  | { status: 'idle' }
  | { status: 'sent'; email: string }
  | { status: 'error'; message?: string; fieldErrors?: Partial<Record<Field, string>>; values: Partial<Record<Field, string>> };

const API_URL = process.env.API_URL ?? 'http://localhost:4000/api';

/** Proxies in front of this server that append to X-Forwarded-For (see .env.example). */
const TRUSTED_PROXY_HOPS = Number(process.env.TRUSTED_PROXY_HOPS ?? 0);

/** The visitor's address, so the API rate-limits each visitor rather than this server. */
async function visitorIp() {
  return clientIpFromChain((await headers()).get('x-forwarded-for'), TRUSTED_PROXY_HOPS);
}

/** Sends the contact form to the NestJS API, which validates and stores it. */
export async function sendMessage(_prev: ContactState, form: FormData): Promise<ContactState> {
  const values = {
    name: String(form.get('name') ?? '').trim(),
    email: String(form.get('email') ?? '').trim(),
    organisation: String(form.get('organisation') ?? '').trim(),
    subject: String(form.get('subject') ?? 'other'),
    message: String(form.get('message') ?? '').trim(),
  };
  const website = String(form.get('website') ?? '');

  // Check the obvious things here so people get instant, specific feedback.
  const fieldErrors: Partial<Record<Field, string>> = {};
  if (values.name.length < 2) fieldErrors.name = 'Enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) fieldErrors.email = 'Enter an email address like name@example.com.';
  if (values.message.length < 20) fieldErrors.message = 'Write at least 20 characters so he knows what you need.';
  if (Object.keys(fieldErrors).length) return { status: 'error', fieldErrors, values };

  try {
    const ip = await visitorIp();
    const res = await fetch(`${API_URL}/contact`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(ip ? { 'x-forwarded-for': ip } : {}) },
      body: JSON.stringify({ ...values, website }),
      signal: AbortSignal.timeout(8000),
    });
    if (res.status === 429) {
      return { status: 'error', message: 'Too many messages from this connection. Wait a minute, then send again.', values };
    }
    if (!res.ok) {
      return {
        status: 'error',
        message: 'The message was not accepted. Check the fields and send again, or write directly to mshnukali@gmail.com.',
        values,
      };
    }
    return { status: 'sent', email: values.email };
  } catch {
    return {
      status: 'error',
      message: 'The message could not be sent because the server did not respond. Send again in a moment, or write directly to mshnukali@gmail.com.',
      values,
    };
  }
}
