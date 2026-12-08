import type { Metadata } from 'next';
import { PasswordForm } from '@/components/admin/PasswordForm';

export const metadata: Metadata = { title: 'Password' };

export default function PasswordPage() {
  return (
    <>
      <h1 className="mb-3 font-serif text-[2.4rem] font-semibold leading-tight tracking-[-0.015em]">Password</h1>
      <PasswordForm />
    </>
  );
}
