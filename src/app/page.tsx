import Image from 'next/image';
import Link from 'next/link';
import { RockHero } from '@/components/RockHero';
import { Parallax } from '@/components/Parallax';
import { LunchDinner } from '@/components/LunchDinner';
import { MenuExplorer } from '@/components/MenuExplorer';
import { FoodPhotos } from '@/components/FoodPhotos';
import { shown, site } from '@/config/site';

export default function Home() {
  const veg = shown(site.vegetarian);
  return (
    <>
      <RockHero />

      <section className="cut-top relative z-10 bg-limestone text-basalt">
        <div className="grid items-end md:grid-cols-12">
          <div className="wrap pb-16 pt-28 md:col-span-7 md:pb-36 md:pt-52 md:!pr-10">
            <h2 className="t-xl">Rough stone, tall glass, a kitchen with range.</h2>
            <div className="mt-10 max-w-[54ch] space-y-5 md:ml-[16%] md:mt-16">
              <p className="lede">Stone-inspired interiors, a double-height hall and a wall of glass. It suits a quick lunch as well as a long table of family.</p>
              <p className="lede">Chef {site.chef} curates the menu: wood-fired pizza next to dan dan noodles, khao suey next to tomato naan.{veg && ` ${veg}`}</p>
            </div>
          </div>
          <Parallax src="/img/lanterns.jpg" alt="Illustration of cane lanterns hanging from a slatted timber ceiling" sizes="(min-width:768px) 42vw, 100vw" className="h-[120vw] md:col-span-5 md:h-[60vw]" />
        </div>
      </section>

      <LunchDinner />

      <section className="relative overflow-hidden bg-slate pb-24 pt-24 md:pb-40 md:pt-36">
        <div className="wrap">
          <h2 className="t-md mb-10 max-w-[30ch] md:mb-16">Pick a cuisine. These are dishes guests talk about.</h2>
          <MenuExplorer />
        </div>
      </section>

      <FoodPhotos />

      <section className="relative" aria-label="Spices">
        <Parallax src="/img/spice.jpg" alt="Illustration of turmeric, chilli and roasted spice heaped on dark stone" sizes="100vw" className="h-[70svh] md:h-[92svh]" />
      </section>

      <section className="cut-top relative z-10 bg-turmeric text-basalt">
        <div className="grid md:grid-cols-12">
          <div className="relative h-[74vw] md:order-2 md:col-span-7 md:h-auto md:min-h-[46vw]">
            <Image src="/img/setting.jpg" alt="Illustration of a long wooden table laid with plates, mustard napkins and candles" fill sizes="(min-width:768px) 60vw, 100vw" className="object-cover" />
          </div>
          <div className="wrap flex flex-col justify-between gap-12 py-16 md:order-1 md:col-span-5 md:pb-28 md:pt-32">
            <h2 className="t-lg">Bring everyone. We&rsquo;ll set the long tables.</h2>
            <div>
              <p className="lede max-w-[38ch]">Birthdays, anniversaries, wedding functions, work dinners. Tell us the date and how many are coming, and the team will take it from there.</p>
              <Link href="/banquet" className="btn btn-dark mt-8">Plan a banquet</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="relative grid bg-basalt md:grid-cols-12">
        <Parallax src="/img/table.jpg" alt="Illustration of a round table laid for four by candlelight" sizes="(min-width:768px) 42vw, 100vw" className="cut-right h-[110vw] md:col-span-5 md:h-[54vw]" />
        <div className="wrap flex flex-col justify-center gap-10 py-20 md:col-span-7">
          <h2 className="t-xl">Your table is on Palm Road.</h2>
          <p className="lede max-w-[42ch]">Rated {site.rating.score} out of 5 across {site.rating.count} <a className="link" href={site.rating.href} target="_blank" rel="noreferrer">Google reviews</a>, as of {site.rating.asOf}. Book ahead for lunch or dinner.</p>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link href="/reserve" className="btn btn-turmeric">Book a table</Link>
            <a href={site.phone.href} className="link py-2 text-lg">Call {site.phone.display}</a>
          </div>
        </div>
      </section>
    </>
  );
}
