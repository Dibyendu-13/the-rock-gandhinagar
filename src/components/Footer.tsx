import Link from 'next/link';
import { nav, site } from '@/config/site';
import { clock } from '@/lib/time';

export function Footer() {
  return (
    <footer className="relative bg-basalt">
      <div className="wrap grid gap-12 pb-14 pt-24 md:grid-cols-12 md:pt-32">
        <p className="t-md font-display md:col-span-5">{site.line}, on Palm Road in Sargasan.</p>
        <address className="not-italic md:col-span-3 md:col-start-7">
          {site.address.lines.map((l) => <span key={l} className="block">{l}</span>)}
          <a href={site.address.maps} target="_blank" rel="noreferrer" className="link mt-3 inline-block py-1">Get directions</a>
        </address>
        <div className="md:col-span-3">
          {site.services.map((s) => <p key={s.id}>{s.name}, {clock(s.opens)} to {clock(s.closes)}</p>)}
          <p>Open every day</p>
          <a href={site.phone.href} className="link mt-3 inline-block py-1">{site.phone.display}</a>
        </div>
      </div>
      <div className="wrap flex flex-wrap items-center justify-between gap-x-10 gap-y-3 border-t border-chalk/15 py-6 text-base text-chalk/75">
        <ul className="-ml-2 flex flex-wrap gap-x-3">
          {[...nav, { href: '/reserve', label: 'Book a table' }].map((n) => <li key={n.href}><Link className="inline-block px-2 py-2 hover:text-chalk" href={n.href}>{n.label}</Link></li>)}
          <li><a className="inline-block px-2 py-2 hover:text-chalk" href={site.instagram.href} target="_blank" rel="noreferrer">Instagram</a></li>
        </ul>
        {site.mode === 'concept' && (
          <p className="max-w-[62ch]">Design concept, not the restaurant&rsquo;s official website. The rooms and still life are 3D illustrations, not photographs of The Rock.</p>
        )}
      </div>
    </footer>
  );
}
