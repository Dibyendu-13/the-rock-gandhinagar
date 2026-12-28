'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { sequence, site } from '@/config/site';

const smooth = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };

/** Same camera and slab motion as the rendered scene, so the lettering stays stuck to the stone. */
function lettering(t: number, height: number, portrait: boolean) {
  const travel = 4.6 * smooth((t - 0.04) / 0.8) ** 1.25;
  const camera = -8.2 + (portrait ? 9.2 : 9.6) * smooth((t - 0.1) / 0.9);
  const near = Math.max(0.6, -2.2 - camera);
  const lens = (portrait ? 25 : 22) - 3 * smooth(t);
  return { x: (travel * lens * height) / 24 / near, scale: 6 / near };
}

export function RockHero() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const left = useRef<HTMLSpanElement>(null);
  const right = useRef<HTMLSpanElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const inside = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const cv = canvas.current!;
    const ctx = cv.getContext('2d', { alpha: false })!;
    const stage = cv.parentElement!;
    const portrait = innerHeight > innerWidth;
    const { dir, frames } = portrait ? sequence.mobile : sequence.desktop;
    const last = frames - 1;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Files are kept compressed. Only the frames around the current one stay
    // decoded, plus a sparse set to fall back on during a fast flick.
    const files: (Blob | undefined)[] = Array(frames);
    const decoded = new Map<number, ImageBitmap>();
    const decoding = new Set<number>();
    const KEEP_EVERY = 6, AHEAD = 7;
    const wanted = (i: number, at: number) => i % KEEP_EVERY === 0 || Math.abs(i - at) <= AHEAD;

    let alive = true;
    let target = 0; // where the scroll is
    let shown = 0; // where the picture is: follows the target smoothly
    let painted = '';
    let height = stage.clientHeight, top = 0, distance = 1;

    const decode = async (i: number) => {
      const file = files[i];
      if (!file || decoded.has(i) || decoding.has(i)) return;
      decoding.add(i);
      try {
        const bmp = await createImageBitmap(file);
        if (alive && wanted(i, Math.round(shown * last))) { decoded.set(i, bmp); painted = ''; } else bmp.close();
      } catch { /* a missing frame falls back to its neighbour */ }
      decoding.delete(i);
    };
    const tend = (at: number) => {
      for (const [i, bmp] of decoded) if (!wanted(i, at)) { bmp.close(); decoded.delete(i); }
      for (let d = 0; d <= AHEAD; d++) { void decode(at + d); void decode(at - d); }
    };
    const nearest = (i: number) => {
      for (let d = 0; d < frames; d++) { const n = decoded.has(i - d) ? i - d : decoded.has(i + d) ? i + d : -1; if (n >= 0) return n; }
      return -1;
    };

    const draw = () => {
      const f = shown * last;
      // Phones have a frame for every step. Wide screens blend between two.
      const i = portrait ? Math.round(f) : Math.floor(f);
      const mix = portrait ? 0 : Math.round((f - i) * 20) / 20;
      const a = nearest(i); if (a < 0) return;
      const key = `${a}/${mix}`;
      if (key === painted) return;
      const bmp = decoded.get(a)!;
      if (cv.width !== bmp.width) { cv.width = bmp.width; cv.height = bmp.height; }
      ctx.globalAlpha = 1;
      ctx.drawImage(bmp, 0, 0);
      const next = decoded.get(i + 1);
      if (mix && next) { ctx.globalAlpha = mix; ctx.drawImage(next, 0, 0); }
      painted = key;
      tend(i);
    };
    const set = (el: HTMLElement, opacity: number, transform?: string) => {
      const on = opacity > 0.01;
      el.style.visibility = on ? 'visible' : 'hidden';
      if (!on) return;
      el.style.opacity = opacity.toFixed(3);
      if (transform) el.style.transform = transform;
    };
    const place = () => {
      const { x, scale } = lettering(shown, height, portrait);
      const word = 1 - smooth((shown - 0.3) / 0.22);
      set(left.current!, word, `translate3d(${-x}px,0,0) scale(${scale})`);
      set(right.current!, word, `translate3d(${x}px,0,0) scale(${scale})`);
      set(foot.current!, 1 - smooth(shown / 0.12));
      const show = smooth((shown - 0.74) / 0.18);
      set(inside.current!, show, `translate3d(0,${(1 - show) * 28}px,0)`);
    };

    const measure = () => {
      height = stage.clientHeight;
      top = root.current!.getBoundingClientRect().top + scrollY;
      distance = Math.max(1, root.current!.offsetHeight - height);
    };
    const tick = (_: number, delta: number) => {
      target = Math.min(1, Math.max(0, (scrollY - top) / distance));
      const gap = target - shown;
      if (Math.abs(gap) > 0.0002) {
        // Same feel at 60 and 120 Hz. Lenis already smooths the mouse wheel.
        shown += gap * (1 - Math.exp(-delta / (portrait ? 95 : 45)));
        place();
      } else if (gap) { shown = target; place(); }
      draw();
    };

    // The address bar changes the height of a phone screen but never its width.
    let width = innerWidth;
    const resize = () => { if (innerWidth === width) return; width = innerWidth; measure(); place(); };

    measure();
    place();
    addEventListener('resize', resize);
    const load = async (i: number) => {
      try {
        const res = await fetch(`/seq/${dir}/${String(i).padStart(3, '0')}.webp`);
        if (res.ok) files[i] = await res.blob();
      } catch { return; }
      if (wanted(i, Math.round(shown * last))) await decode(i);
    };
    (async () => {
      await load(0);
      if (!alive) return;
      draw();
      setReady(true);
      if (reduced) return;
      gsap.ticker.add(tick);
      // Coarse pass first, so scrolling early still shows the rock opening.
      const order = [...Array(frames).keys()].slice(1).sort((a, b) => Number(a % KEEP_EVERY !== 0) - Number(b % KEEP_EVERY !== 0) || a - b);
      const worker = async () => { while (alive && order.length) await load(order.shift()!); };
      await Promise.all([1, 2, 3, 4].map(worker));
    })();
    return () => {
      alive = false;
      gsap.ticker.remove(tick);
      removeEventListener('resize', resize);
      decoded.forEach((b) => b.close());
    };
  }, []);

  return (
    <section ref={root} className="relative h-[430svh] motion-reduce:h-svh" aria-label="Welcome">
      <div className="sticky top-0 h-svh overflow-hidden bg-basalt">
        <canvas ref={canvas} className="absolute inset-0 h-full w-full object-cover" aria-hidden />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-linear-to-b from-basalt/90 via-basalt/55 to-transparent" aria-hidden />

        <h1 className="absolute inset-0 text-chalk">
          <span className="sr-only">{site.name}</span>
          <span aria-hidden className={`pointer-events-none absolute inset-x-0 top-[44%] block -translate-y-1/2 font-display text-[clamp(8.6rem,41vw,30rem)] leading-[0.8] tracking-[-0.045em] transition-opacity duration-[1400ms] md:text-[clamp(12rem,33vw,42rem)] ${ready ? 'opacity-100' : 'opacity-0'}`}>
            <span ref={left} className="absolute right-1/2 top-0 origin-right -translate-y-1/2 pr-[0.015em] will-change-transform">Ro</span>
            <span ref={right} className="absolute left-1/2 top-0 origin-left -translate-y-1/2 pl-[0.015em] will-change-transform">ck</span>
          </span>
        </h1>

        <div ref={foot} className="wrap absolute inset-x-0 bottom-14 flex items-end justify-between gap-6 md:bottom-12">
          <p className="t-md max-w-[17ch] font-display">Restaurant and banquet in Sargasan, Gandhinagar</p>
          <p className="hidden pb-1 text-right motion-reduce:!hidden sm:block">Scroll to open the rock</p>
        </div>

        <div ref={inside} style={{ opacity: 0, visibility: 'hidden' }} className="absolute inset-x-0 bottom-0 bg-linear-to-t from-basalt via-basalt/75 to-transparent pt-32">
          <div className="wrap flex flex-col items-start justify-between gap-7 pb-16 md:flex-row md:items-end md:pb-14">
            <p className="t-xl max-w-[12ch] font-display leading-[0.95] tracking-[-0.03em]">Come in. Sit under the lanterns.</p>
            <Link href="/reserve" className="btn btn-turmeric">Book a table</Link>
          </div>
        </div>

        <Opening done={ready} />
      </div>
    </section>
  );
}

/** A line of light runs down the seam, then the dark lifts off the rock. */
function Opening({ done }: { done: boolean }) {
  const el = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (!done || !el.current) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setGone(true);
    const tl = gsap.timeline({ onComplete: () => setGone(true) })
      .fromTo(line.current, { scaleY: 0 }, { scaleY: 1, duration: 0.9, ease: 'power3.inOut' })
      .to(el.current, { backgroundColor: 'rgba(20,25,26,0)', duration: 1.3, ease: 'power2.inOut' }, '-=0.15')
      .to(line.current, { opacity: 0, duration: 0.8 }, '<0.3');
    return () => { tl.kill(); };
  }, [done]);
  if (gone) return null;
  return (
    <div ref={el} className="pointer-events-none absolute inset-0 bg-basalt" aria-hidden>
      <div ref={line} className="absolute left-1/2 top-0 h-full w-[3px] origin-top scale-y-0 bg-turmeric" style={{ clipPath: 'polygon(20% 0,80% 0,100% 30%,40% 55%,100% 78%,60% 100%,10% 100%,0 60%,50% 32%)' }} />
    </div>
  );
}
