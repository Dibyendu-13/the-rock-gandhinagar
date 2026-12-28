# The Rock Restaurant & Banquet, website

Next.js, TypeScript, Tailwind CSS, Framer Motion, GSAP and Lenis.

## Run it

Needs Node.js 20.9 or newer.

```
npm install
npm run dev
```

Open http://localhost:3000. For the production version: `npm run build`, then `npm start`. The build writes the finished site to `out`.

## Change the content

All business details are in `src/config/site.ts`.

Details marked `confirmed: false` never appear on the site. Check each one with the owner, correct the value, then set `confirmed: true`:

| Detail | Why it is hidden |
| --- | --- |
| WhatsApp number | The booking number is known, but nobody has confirmed it is on WhatsApp. Confirming it adds the "Send on WhatsApp" button. |
| Fully vegetarian | Google says yes. EazyDiner says it serves both. |
| Banquet capacity | No public figure found. |
| Parking | Google and EazyDiner disagree. |

To show prices, add `price: '₹...'` to a dish in the same file.

## Add food photos

1. Put portrait photos, at least 1200 x 1500 pixels, in `public/photos`.
2. List them under `photos` in `src/config/site.ts`.

The gallery stays hidden until the first photo is listed.

## Deploy

`netlify.toml` holds the settings. Connect the repository in Netlify and it builds the site and publishes `out`.
To deploy by hand, run `npm run build` and drag the `out` folder onto Netlify, not `.next`.

## Before going live

1. Get the owner's approval, and their go-ahead to use the name.
2. Replace the 3D illustrations in `public/img` with photos of the restaurant. Keep the same file names. Then update the `alt` text and remove the illustration note in `src/components/Footer.tsx`.
3. Confirm the address, hours, phone number, chef and dishes.
4. Set `mode: 'live'` and the real `url` in `src/config/site.ts`. This removes the "Design concept" label and lets search engines in.

## How bookings work

The form checks the details and prepares a request. The guest then calls the restaurant, or sends it on WhatsApp once that number is confirmed. Nothing is stored or sent automatically.

## The opening scene

`public/seq` holds the numbered frames that play as you scroll: `d` for wide screens, `m` for phones. The scripts that made them are in `scene/` (Python with the `bpy` package).
