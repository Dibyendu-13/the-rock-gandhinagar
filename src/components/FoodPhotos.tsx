import Image from 'next/image';
import { photos } from '@/config/site';

/** A strip of real food photos to swipe or scroll through. Hidden until there are photos. */
export function FoodPhotos() {
  if (!photos.length) return null;
  return (
    <section aria-label="Food photos" className="bg-slate pb-24 md:pb-36">
      <ul tabIndex={0} aria-label="Scroll sideways for more photos" className="wrap flex snap-x snap-mandatory gap-3 overflow-x-auto pb-4 [scrollbar-color:var(--color-turmeric)_transparent] [scrollbar-width:thin] md:gap-5">
        {photos.map((p, i) => (
          <li key={p.src + i} className={`shrink-0 snap-center ${i % 3 === 1 ? 'w-[64vw] md:mt-20 md:w-[24vw]' : 'w-[78vw] md:w-[33vw]'}`}>
            <figure>
              <div className="relative aspect-[4/5] overflow-hidden"><Image src={p.src} alt={p.alt} fill sizes="(min-width:768px) 33vw, 78vw" className="object-cover" /></div>
              <figcaption className="t-md mt-3 font-display">{p.dish}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
