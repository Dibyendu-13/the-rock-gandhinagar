import type { Metadata } from 'next';
import Link from 'next/link';
import { Parallax } from '@/components/Parallax';
import { OpenNow } from '@/components/OpenNow';
import { shown, site } from '@/config/site';
import { clock } from '@/lib/time';

export const metadata: Metadata = { title: 'Visit', description: 'Address, opening hours and directions for The Rock on Palm Road, Sargasan, Gandhinagar.' };

export default function Visit() {
  const parking = shown(site.parking);
  return (
    <section className="grid bg-limestone text-basalt md:min-h-svh md:grid-cols-12">
      <Parallax priority src="/img/day.jpg" alt="Illustration of the hall in daylight, with palms outside the glass" sizes="(min-width:768px) 42vw, 100vw" className="cut-right h-[86vw] md:col-span-5 md:h-auto" />
      <div className="wrap flex flex-col justify-center gap-14 pb-24 pt-14 md:col-span-7 md:pb-20 md:pt-40">
        <div>
          <h1 className="t-xl">Look for Pramukh Om. We&rsquo;re next door.</h1>
          <OpenNow className="lede mt-8" />
        </div>
        <div className="grid gap-10 sm:grid-cols-2">
          <address className="not-italic">
            <h2 className="t-md mb-3">Address</h2>
            {site.address.lines.map((l) => <span key={l} className="block text-xl">{l}</span>)}
            {parking && <p className="mt-3">{parking}</p>}
          </address>
          <div>
            <h2 className="t-md mb-3">Hours</h2>
            <dl className="grid w-fit grid-cols-[auto_auto] gap-x-6 text-xl">
              {site.services.map((s) => (<div key={s.id} className="contents"><dt>{s.name}</dt><dd>{clock(s.opens)} to {clock(s.closes)}</dd></div>))}
            </dl>
            <p className="mt-1 text-xl">Every day</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <a href={site.address.maps} target="_blank" rel="noreferrer" className="btn btn-dark">Get directions</a>
          <Link href="/reserve" className="link py-2 text-lg">Book a table</Link>
          <a href={site.phone.href} className="link py-2 text-lg">{site.phone.display}</a>
        </div>
      </div>
    </section>
  );
}
