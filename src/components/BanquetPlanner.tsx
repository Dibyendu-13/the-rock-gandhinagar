'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { occasions } from '@/config/site';

/** Tables fill in as the headcount rises, eight chairs to a table. */
export function BanquetPlanner() {
  const [occasion, setOccasion] = useState(occasions[0]);
  const [guests, setGuests] = useState(60);
  const router = useRouter();
  const tables = Math.ceil(guests / 8);
  return (
    <div>
      <fieldset>
        <legend className="mb-3 font-medium">Occasion</legend>
        <div className="flex flex-wrap gap-2">
          {occasions.map((o) => <button key={o} type="button" className="chip" aria-pressed={o === occasion} onClick={() => setOccasion(o)}>{o}</button>)}
        </div>
      </fieldset>
      <div className="mt-10">
        <div className="flex items-end justify-between">
          <label htmlFor="heads" className="font-medium">Guests</label>
          <output htmlFor="heads" className="font-display text-7xl leading-[0.8] tracking-tight">{guests}</output>
        </div>
        <input id="heads" type="range" min={16} max={200} step={4} value={guests} onChange={(e) => setGuests(+e.target.value)} className="mt-6 h-11 w-full accent-basalt" />
        <svg viewBox="0 0 520 132" className="mt-4 w-full" role="img" aria-label={`About ${tables} long tables of eight`}>
          {Array.from({ length: 25 }, (_, i) => {
            const x = 6 + (i % 9) * 57, y = 14 + Math.floor(i / 9) * 42, on = i < tables;
            const seats = on ? Math.min(8, guests - i * 8) : 0;
            return (
              <g key={i} style={{ opacity: on ? 1 : 0.16, transition: 'opacity .3s' }}>
                <rect x={x} y={y} width="46" height="11" fill="var(--color-basalt)" />
                {Array.from({ length: 8 }, (_, s) => <rect key={s} x={x + 2 + (s % 4) * 11.6} y={s < 4 ? y - 7 : y + 14} width="7" height="4" fill="var(--color-basalt)" opacity={on && s >= seats ? 0.2 : 1} />)}
              </g>
            );
          })}
        </svg>
        <p className="mt-2 text-base">A rough picture at eight to a table. The team will confirm the layout and how many the hall holds.</p>
      </div>
      <button className="btn btn-dark mt-8 w-full sm:w-auto" onClick={() => router.push(`/reserve?for=banquet&occasion=${encodeURIComponent(occasion)}&guests=${guests}`)}>Choose a date</button>
    </div>
  );
}
