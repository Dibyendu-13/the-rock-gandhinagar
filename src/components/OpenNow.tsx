'use client';
import { useEffect, useState } from 'react';
import { indiaNow, openStatus } from '@/lib/time';

export function OpenNow({ className = '' }: { className?: string }) {
  const [s, set] = useState<ReturnType<typeof openStatus> | null>(null);
  useEffect(() => {
    const go = () => set(openStatus(indiaNow().minutes));
    go();
    const id = setInterval(go, 30000);
    return () => clearInterval(id);
  }, []);
  return <p className={`min-h-[1.5em] ${className}`} aria-live="polite">{s?.text ?? 'Open every day for lunch and dinner'}</p>;
}
