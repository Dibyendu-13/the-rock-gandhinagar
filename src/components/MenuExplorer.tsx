'use client';
import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { menu } from '@/config/site';

export function MenuExplorer() {
  const [id, setId] = useState(menu[0].id);
  const course = menu.find((c) => c.id === id)!;
  const move = (e: React.KeyboardEvent, i: number) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const next = menu[(i + d + menu.length) % menu.length];
    setId(next.id);
    document.getElementById(`tab-${next.id}`)?.focus();
  };
  return (
    <div className="grid gap-x-12 gap-y-10 md:grid-cols-12">
      <div role="tablist" aria-label="Cuisines" className="-mx-5 flex gap-1 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:col-span-6 md:mx-0 md:block md:px-0">
        {menu.map((c, i) => (
          <button key={c.id} id={`tab-${c.id}`} role="tab" aria-selected={c.id === id} aria-controls="dishes" tabIndex={c.id === id ? 0 : -1}
            onClick={() => setId(c.id)} onPointerEnter={(e) => e.pointerType === 'mouse' && setId(c.id)} onKeyDown={(e) => move(e, i)}
            className={`shrink-0 pr-5 text-left font-display text-[2.4rem] leading-[1.12] tracking-[-0.03em] transition-[color,translate] duration-500 md:block md:text-[clamp(3.5rem,8vw,8.4rem)] md:leading-[1] ${c.id === id ? 'text-turmeric md:translate-x-[0.18em]' : 'text-chalk/45 hover:text-chalk/80'}`}>
            {c.name}
          </button>
        ))}
      </div>
      <div id="dishes" role="tabpanel" aria-labelledby={`tab-${id}`} className="min-h-[23rem] md:col-span-5 md:col-start-8 md:min-h-0 md:pt-4">
        <AnimatePresence mode="wait" initial={false}>
          <motion.ul key={id} initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.22 }}>
            {course.dishes.map((d) => <li key={d.name} className="t-md border-b border-chalk/20 py-3 first:pt-0">{d.name}</li>)}
          </motion.ul>
        </AnimatePresence>
        <Link href="/menu" className="link mt-8 inline-block py-1 text-lg">See all the dishes</Link>
      </div>
    </div>
  );
}
