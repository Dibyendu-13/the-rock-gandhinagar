'use client';
import { useEffect, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** An image that drifts slowly inside its frame while you scroll past it. */
export function Parallax({ src, alt, sizes, className = '', priority = false }: { src: string; alt: string; sizes: string; className?: string; priority?: boolean }) {
  const frame = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    // Tied to scroll events, this drift stutters on phones, so it is for mice only.
    mm.add('(prefers-reduced-motion: no-preference) and (hover: hover)', () => {
      gsap.fromTo(inner.current, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: frame.current, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    return () => mm.revert();
  }, []);
  return (
    <div ref={frame} className={`relative overflow-hidden ${className}`}>
      <div ref={inner} className="absolute inset-x-0 -inset-y-[8%]">
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
    </div>
  );
}
