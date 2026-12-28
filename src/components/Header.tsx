'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { nav, site } from '@/config/site';

const ease = [0.7, 0, 0.15, 1] as const;

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [path]);

  useEffect(() => {
    let last = scrollY;
    const on = () => {
      const y = scrollY;
      const heroEnd = path === '/' ? innerHeight * 3.4 : 60;
      setSolid(y > heroEnd || path === '/reserve' || path === '/visit');
      setHidden(y > heroEnd && y > last + 2);
      last = y;
    };
    on();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, [path]);

  useEffect(() => {
    dispatchEvent(new CustomEvent('scroll-lock', { detail: open }));
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); toggle.current?.focus(); }
    };
    addEventListener('keydown', key);
    return () => { document.body.style.overflow = ''; removeEventListener('keydown', key); };
  }, [open]);

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color] duration-500 focus-within:translate-y-0 ${hidden && !open ? '-translate-y-full' : ''} ${solid && !open ? 'bg-basalt' : ''}`}>
        <div className="wrap flex h-18 items-center justify-between gap-6 md:h-20">
          <Link href="/" className="font-display text-2xl tracking-tight" aria-label={`${site.name}, home`}>The Rock</Link>
          {site.mode === 'concept' && <p className="-ml-2 mr-auto pt-1.5 text-sm text-chalk/80">Design concept</p>}
          <nav aria-label="Main" className="hidden items-center gap-9 md:flex">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} aria-current={path === n.href ? 'page' : undefined} className="py-2 underline-offset-8 hover:underline aria-[current=page]:underline">{n.label}</Link>
            ))}
            <Link href="/reserve" className="btn btn-turmeric !min-h-11">Book a table</Link>
          </nav>
          <button ref={toggle} className="-mr-3 min-h-12 px-3 text-lg md:hidden" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((v) => !v)}>
            {open ? 'Close' : 'Menu'}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <div id="mobile-menu" className="fixed inset-0 z-40 md:hidden">
            {/* The menu closes over the page the way the rock face does. */}
            {[-1, 1].map((side) => (
              <motion.div key={side} className={`absolute inset-y-0 w-[56%] bg-slate ${side < 0 ? 'left-0' : 'right-0'}`}
                style={{ clipPath: side < 0 ? 'polygon(0 0,91% 0,97% 14%,88% 31%,95% 48%,90% 66%,99% 82%,92% 100%,0 100%)' : 'polygon(0 0,100% 0,100% 100%,0 100%)' }}
                initial={{ x: `${side * 101}%` }} animate={{ x: 0 }} exit={{ x: `${side * 101}%` }} transition={{ duration: 0.65, ease }} />
            ))}
            <motion.nav aria-label="Mobile" className="wrap relative flex h-full flex-col justify-between overflow-y-auto pb-10 pt-28"
              initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.45 } }} exit={{ opacity: 0, transition: { duration: 0.15 } }}>
              <ul className="space-y-3">
                {[{ href: '/', label: 'Home' }, ...nav, { href: '/reserve', label: 'Book a table' }].map((n) => (
                  <li key={n.href}><Link href={n.href} onClick={() => setOpen(false)} className="block py-1 font-display text-[2.7rem] leading-none tracking-tight">{n.label}</Link></li>
                ))}
              </ul>
              <div className="space-y-1 text-lg">
                <a className="block py-1" href={site.phone.href}>{site.phone.display}</a>
                <a className="block py-1" href={site.instagram.href} target="_blank" rel="noreferrer">{site.instagram.handle}</a>
              </div>
            </motion.nav>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
