import type { Metadata } from 'next';
import Link from 'next/link';
import { Parallax } from '@/components/Parallax';
import { FoodPhotos } from '@/components/FoodPhotos';
import { menu, shown, site } from '@/config/site';

export const metadata: Metadata = { title: 'Menu', description: 'Italian, Asian, Mexican and Indian dishes at The Rock, Sargasan.' };

export default function MenuPage() {
  const veg = shown(site.vegetarian);
  return (
    <>
      <section className="bg-slate">
        <div className="wrap grid gap-10 pb-16 pt-36 md:grid-cols-12 md:pb-24 md:pt-52">
          <h1 className="t-xl md:col-span-8">Four cuisines, then something sweet.</h1>
          <p className="lede self-end md:col-span-4">These are dishes guests mention by name, not the whole menu. Ask for today&rsquo;s full menu and prices when you book.{veg && ` ${veg}`}</p>
        </div>
        <FoodPhotos />
        <div className="wrap pb-28 md:pb-44">
          {menu.map((c) => (
            <section key={c.id} aria-labelledby={c.id} className="grid gap-x-12 gap-y-4 border-t border-chalk/25 py-10 md:grid-cols-12 md:py-14">
              <h2 id={c.id} className="t-lg text-turmeric md:sticky md:top-28 md:col-span-5 md:self-start">{c.name}</h2>
              <ul className="md:col-span-7">
                {c.dishes.map((d) => (
                  <li key={d.name} className="py-2.5 md:py-3">
                    <div className="flex items-baseline justify-between gap-6">
                      <h3 className="t-md">{d.name}</h3>
                      {d.price && <span className="t-md">{d.price}</span>}
                    </div>
                    {d.note && <p className="mt-1 max-w-[52ch] text-chalk/75">{d.note}</p>}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>
      <section className="cut-top relative z-10 bg-basalt">
        <Parallax src="/img/spice.jpg" alt="Illustration of turmeric, chilli and roasted spice heaped on dark stone" sizes="100vw" className="h-[60svh]" />
        <div className="wrap flex flex-col items-start justify-between gap-8 py-16 md:flex-row md:items-center">
          <p className="t-md max-w-[28ch] font-display">Allergies, or no onion and garlic? Add a note to your booking.</p>
          <Link href="/reserve" className="btn btn-turmeric">Book a table</Link>
        </div>
      </section>
    </>
  );
}
