'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { MotionConfig } from 'framer-motion';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenis = useRef<Lenis | null>(null);
  const path = usePathname();

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    // Ignore the resize a phone fires when its address bar slides away.
    ScrollTrigger.config({ ignoreMobileResize: true });
    // Touch screens already scroll smoothly. Lenis is only for the mouse wheel.
    if (matchMedia('(prefers-reduced-motion: reduce), (hover: none) and (pointer: coarse)').matches) return;
    const l = new Lenis({ lerp: 0.11, anchors: true });
    lenis.current = l;
    l.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    const lock = (e: Event) => ((e as CustomEvent<boolean>).detail ? l.stop() : l.start());
    window.addEventListener('scroll-lock', lock);
    return () => {
      window.removeEventListener('scroll-lock', lock);
      gsap.ticker.remove(tick);
      l.destroy();
      lenis.current = null;
    };
  }, []);

  useEffect(() => {
    lenis.current?.resize();
    if (!location.hash && lenis.current) lenis.current.scrollTo(0, { immediate: true, force: true });
    const id = setTimeout(() => ScrollTrigger.refresh(), 250);
    return () => clearTimeout(id);
  }, [path]);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
