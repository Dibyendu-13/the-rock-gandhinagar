'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { site } from '@/config/site';
import { clock, indiaNow } from '@/lib/time';
import { OpenNow } from './OpenNow';

// Offsets that make the divider read as a crack in stone, not a slider.
const crack = [0.6, -1.2, 0.3, 1.5, -0.4, -1.7, 0.2, 1.1, -0.9, 0.5];
const edge = (x: number) => crack.map((o, i) => `${(x + o * Math.min(1, Math.min(x, 100 - x) / 4)).toFixed(2)}% ${((i / (crack.length - 1)) * 100).toFixed(1)}%`);

export function LunchDinner() {
  const [x, setX] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const raf = useRef(0);
  const [lunch, dinner] = site.services;

  useEffect(() => {
    // Lead with whichever service the restaurant is closer to.
    setX(indiaNow().minutes < 15 * 60 ? 66 : 34);
    return () => cancelAnimationFrame(raf.current);
  }, []);

  const from = (clientX: number) => {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      if (!box.current) return;
      const r = box.current.getBoundingClientRect();
      setX(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
    });
  };
  const glide = (to: number) => {
    cancelAnimationFrame(raf.current);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setX(to);
    const start = performance.now(), a = x;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 900), e = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      setX(a + (to - a) * e);
      if (t < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  return (
    <section className="relative bg-basalt" aria-labelledby="hours">
      <div ref={box} className="relative h-[78svh] min-h-[34rem] touch-pan-y select-none overflow-hidden md:h-svh"
        onPointerDown={(e) => { if ((e.target as HTMLElement).closest('button')) return; cancelAnimationFrame(raf.current); dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); from(e.clientX); }}
        onPointerMove={(e) => dragging.current && from(e.clientX)}
        onPointerUp={() => (dragging.current = false)} onPointerCancel={() => (dragging.current = false)}>
        <Image src="/img/night.jpg" alt="Illustration of the hall at night, lit by cane lanterns" fill sizes="100vw" className="object-cover" draggable={false} />
        <div className="absolute inset-0" style={{ clipPath: `polygon(0 0, ${edge(x).join(', ')}, 0 100%)` }}>
          <Image src="/img/day.jpg" alt="Illustration of the same hall in daylight, with palms outside the glass" fill sizes="100vw" className="object-cover" draggable={false} />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-turmeric" aria-hidden
          style={{ clipPath: `polygon(${edge(x).join(', ')}, ${edge(x + 0.28).reverse().join(', ')})` }} />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-basalt/90 via-transparent to-basalt/40" />

        <h2 id="hours" className="sr-only">Lunch and dinner hours</h2>
        <div role="slider" tabIndex={0} aria-label="Compare the hall at lunch and at dinner" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(x)} aria-valuetext={x > 50 ? 'Mostly lunch' : 'Mostly dinner'}
          onKeyDown={(e) => { const d = { ArrowLeft: -5, ArrowRight: 5, Home: -100, End: 100 }[e.key]; if (d) { e.preventDefault(); setX((v) => Math.min(100, Math.max(0, v + d))); } }}
          className="absolute top-[42%] grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize place-items-center bg-turmeric text-basalt" style={{ left: `clamp(2rem, ${x}%, calc(100% - 2rem))`, clipPath: 'polygon(22% 4%,71% 0,100% 33%,92% 78%,58% 100%,14% 90%,0 47%)' }}>
          <svg width="26" height="14" viewBox="0 0 26 14" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M7 1 1 7l6 6M19 1l6 6-6 6" /></svg>
        </div>

        <div className="wrap absolute inset-x-0 bottom-12 flex items-end justify-between gap-4 md:bottom-14">
          {[{ s: lunch, to: 100 }, { s: dinner, to: 0 }].map(({ s, to }) => (
            <button key={s.id} onClick={() => glide(to)} className={to ? 'text-left' : 'text-right'}>
              <span className="t-lg block font-display leading-none tracking-[-0.025em]">{s.name}</span>
              <span className="mt-2 block text-base sm:text-lg">{clock(s.opens)} to {clock(s.closes)}</span>
            </button>
          ))}
        </div>
      </div>
      <OpenNow className="wrap py-6 text-center text-lg" />
    </section>
  );
}
