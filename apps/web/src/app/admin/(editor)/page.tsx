import type { Metadata } from 'next';
import { Overview } from '@/components/admin/Overview';

export const metadata: Metadata = { title: 'Start' };

export default function AdminHome() {
  return (
    <>
      <h1 className="font-serif text-[2.4rem] font-semibold leading-tight tracking-[-0.015em]">What would you like to change?</h1>
      <Overview />
    </>
  );
}
