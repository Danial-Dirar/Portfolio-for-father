import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginForm } from '@/components/admin/LoginForm';

export const metadata: Metadata = { title: 'Sign in' };

async function Form({ searchParams }: { searchParams: PageProps<'/admin/login'>['searchParams'] }) {
  const params = await searchParams;
  const next = typeof params.next === 'string' ? params.next : '/admin';
  const notice = params.expired ? 'Your session ended. Sign in again to carry on.' : params.signedOut ? 'You are signed out.' : undefined;

  return (
    <>
      {notice && (
        <p role="status" className="mt-6 rounded-lg bg-recharge-soft px-4 py-3 text-accent">
          {notice}
        </p>
      )}
      <LoginForm next={next} />
    </>
  );
}

export default function LoginPage({ searchParams }: PageProps<'/admin/login'>) {
  return (
    <main id="main" className="mx-auto grid min-h-dvh max-w-md content-center px-5 py-16">
      <p className="font-serif text-[1.15rem] font-semibold">Dr Md. Iquebal Hossain</p>
      <h1 className="mt-1 font-serif text-[2.4rem] font-semibold leading-tight tracking-[-0.015em]">Site editor</h1>
      <p className="mt-3 text-text-soft">Sign in to change the text and photos on the site.</p>
      <Suspense>
        <Form searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
