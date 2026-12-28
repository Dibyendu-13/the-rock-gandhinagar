import type { Metadata } from 'next';
import Image from 'next/image';
import { BanquetPlanner } from '@/components/BanquetPlanner';
import { shown, site } from '@/config/site';

export const metadata: Metadata = { title: 'Banquet', description: 'Hold a wedding function, birthday or work event at The Rock in Sargasan, Gandhinagar.' };

export default function Banquet() {
  const capacity = shown(site.banquetCapacity);
  const parking = shown(site.parking);
  return (
    <>
      <section className="relative flex h-svh min-h-[36rem] items-end overflow-hidden">
        <Image src="/img/banquet.jpg" alt="Illustration of the hall set with long banquet tables under lanterns" fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-linear-to-t from-basalt via-basalt/25 to-basalt/45" />
        <h1 className="t-xl wrap relative max-w-[11ch] pb-24 md:pb-20">One hall, one long evening.</h1>
      </section>
      <section className="cut-top relative z-10 bg-turmeric text-basalt">
        <div className="wrap grid gap-14 pb-24 pt-24 md:grid-cols-12 md:pb-36 md:pt-40">
          <div className="md:col-span-5">
            <h2 className="t-lg">Start with the numbers.</h2>
            <div className="lede mt-8 max-w-[40ch] space-y-5">
              <p>Choose the occasion and a rough headcount. You can change both later.</p>
              {capacity && <p>{capacity}</p>}
              {parking && <p>{parking}</p>}
              <p>Would you rather talk it through? Call <a href={site.phone.href} className="link whitespace-nowrap">{site.phone.display}</a>.</p>
            </div>
          </div>
          <div className="md:col-span-6 md:col-start-7"><BanquetPlanner /></div>
        </div>
      </section>
    </>
  );
}
