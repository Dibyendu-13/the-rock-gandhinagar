/**
 * Everything the site says about the restaurant lives in this file.
 *
 * A `Fact` with `confirmed: false` is never shown on the site. Check it with
 * the owner, correct the value, then set `confirmed: true`.
 */
export type Fact<T> = { value: T; confirmed: boolean; source: string };

export const shown = <T,>(fact: Fact<T>): T | null => (fact.confirmed ? fact.value : null);

export const site = {
  /**
   * 'concept' shows a "design concept" label and blocks search engines.
   * Switch to 'live' only once the owner has approved the site.
   */
  mode: 'concept' as 'concept' | 'live',
  /** Netlify fills in URL when it builds. Replace this with the real domain once there is one. */
  url: process.env.URL ?? 'http://localhost:3000',

  name: 'The Rock Restaurant & Banquet',
  shortName: 'The Rock',
  line: 'Stone, spice and senses', // their Google profile
  chef: 'Namrata Chhetry', // their Google profile

  phone: { display: '+91 82828 23980', href: 'tel:+918282823980' }, // Instagram bio, Tripadvisor, Zomato
  instagram: { handle: '@therock_india', href: 'https://www.instagram.com/therock_india/' },

  address: {
    lines: ['Palm Road, beside Pramukh Om', 'Sargasan, Gandhinagar', 'Gujarat 382419'],
    maps: 'https://maps.google.com/maps?cid=14768608205617763166',
  },

  /** 24-hour clock, India time, every day. Source: Google, Zomato, EazyDiner. */
  services: [
    { id: 'lunch', name: 'Lunch', opens: '11:30', closes: '15:00' },
    { id: 'dinner', name: 'Dinner', opens: '18:30', closes: '23:00' },
  ] as const,

  rating: {
    score: '4.6',
    count: '2,686',
    asOf: 'December 2026',
    href: 'https://maps.google.com/maps?cid=14768608205617763166',
  },

  /** Digits only with country code, e.g. '918282823980'. Turns on the WhatsApp button. */
  whatsapp: {
    value: '918282823980',
    confirmed: false,
    source: 'This is the booking phone number. Nobody has confirmed it is on WhatsApp.',
  } satisfies Fact<string>,

  vegetarian: {
    value: 'The kitchen is fully vegetarian.',
    confirmed: false,
    source: 'Google says vegetarian only. EazyDiner says it serves both.',
  } satisfies Fact<string>,

  banquetCapacity: {
    value: '',
    confirmed: false,
    source: 'No public figure found. Ask the owner for seated and floating numbers.',
  } satisfies Fact<string>,

  parking: {
    value: 'Free parking on site, with valet.',
    confirmed: false,
    source: 'Google lists free and valet parking. EazyDiner says there is none.',
  } satisfies Fact<string>,
};

export type Dish = { name: string; price?: string; note?: string };
export type Course = { id: string; name: string; dishes: Dish[] };

/**
 * Dishes that guests and listings name publicly (Google, EazyDiner, Mindtrip).
 * This is not the full menu. Add `price` or `note` to a dish and it appears.
 */
export const menu: Course[] = [
  {
    id: 'italian',
    name: 'Italian',
    dishes: [
      { name: 'Chipotle Crunch Pizza' },
      { name: 'Gnocchi' },
      { name: 'Lasagne' },
      { name: 'Alfredo Pasta' },
      { name: 'Classic Risotto' },
      { name: 'Smoked Spaghetti' },
      { name: 'Tomato Bruschetta' },
    ],
  },
  {
    id: 'asian',
    name: 'Asian',
    dishes: [
      { name: 'Dan Dan Noodles' },
      { name: 'Burmese Khao Suey' },
      { name: 'Kinoko Ramen' },
      { name: 'Stir-Fried Udon' },
      { name: 'Kung Pao Paneer' },
    ],
  },
  { id: 'mexican', name: 'Mexican', dishes: [{ name: 'Rice Bowl with Guacamole' }, { name: 'Burrito Bowl' }] },
  { id: 'indian', name: 'Indian', dishes: [{ name: 'Tomato Naan' }, { name: 'Gulab Jamun' }] },
  {
    id: 'sweet',
    name: 'Sweet',
    dishes: [{ name: 'Tiramisu' }, { name: 'Hot Chocolate Brownie' }, { name: 'Hazelnut Cold Coffee' }],
  },
];

/**
 * Real food photos. The gallery appears on the home and menu pages as soon as
 * there is one entry here. Put the files in public/photos, for example:
 *   { src: '/photos/tiramisu.jpg', dish: 'Tiramisu', alt: 'Tiramisu dusted with cocoa on a stone plate' },
 * Use portrait photos, at least 1200 x 1500 pixels.
 */
export type Photo = { src: string; dish: string; alt: string };
export const photos: Photo[] = [];

export const occasions = ['Wedding function', 'Birthday', 'Anniversary', 'Family gathering', 'Work event', 'Something else'];

export const nav = [
  { href: '/menu', label: 'Menu' },
  { href: '/banquet', label: 'Banquet' },
  { href: '/visit', label: 'Visit' },
];

/** Frame counts must match the files in public/seq. */
export const sequence = { desktop: { dir: 'd', frames: 40 }, mobile: { dir: 'm', frames: 55 } };
