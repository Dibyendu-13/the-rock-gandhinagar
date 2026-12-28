import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource/faculty-glyphic';
import '@fontsource-variable/anek-latin/wght.css';
import './globals.css';
import { site } from '@/config/site';
import { SmoothScroll } from '@/components/SmoothScroll';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

const live = site.mode === 'live';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}, Gandhinagar`, template: `%s | ${site.shortName}, Gandhinagar` },
  description: 'Italian, Asian, Mexican and Indian cooking in a stone and glass hall on Palm Road, Sargasan. Lunch, dinner and banquets.',
  robots: live ? undefined : { index: false, follow: false },
  openGraph: { images: ['/img/night.jpg'] },
};
export const viewport: Viewport = { themeColor: '#14191a' };

export default function RootLayout({ children }: { children: ReactNode }) {
  const schema = {
    '@context': 'https://schema.org', '@type': 'Restaurant', name: site.name, telephone: site.phone.display,
    address: { '@type': 'PostalAddress', streetAddress: site.address.lines[0], addressLocality: 'Gandhinagar', addressRegion: 'Gujarat', postalCode: '382419', addressCountry: 'IN' },
    openingHoursSpecification: site.services.map((s) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: s.opens, closes: s.closes })),
    servesCuisine: ['Italian', 'Asian', 'Mexican', 'Indian'], sameAs: [site.instagram.href],
  };
  return (
    <html lang="en-IN">
      <body>
        <a href="#main" className="btn btn-turmeric fixed left-4 top-4 z-[100] -translate-y-24 focus:translate-y-0">Skip to content</a>
        {live && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />}
        <SmoothScroll>
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </SmoothScroll>
      </body>
    </html>
  );
}
