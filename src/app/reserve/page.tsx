import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ReserveForm } from '@/components/ReserveForm';

export const metadata: Metadata = { title: 'Book a table', description: 'Request a table or a banquet date at The Rock, Sargasan.' };

export default function Reserve() {
  return (
    <section className="min-h-svh bg-limestone text-basalt">
      <Suspense><ReserveForm /></Suspense>
    </section>
  );
}
