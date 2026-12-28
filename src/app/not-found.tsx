import Link from 'next/link';
export default function NotFound() {
  return (
    <section className="wrap flex min-h-svh flex-col items-start justify-center gap-8 bg-slate">
      <h1 className="t-xl max-w-[12ch]">Solid rock. Nothing behind this one.</h1>
      <p className="lede">The page has moved or never existed.</p>
      <Link href="/" className="btn btn-turmeric">Go to the home page</Link>
    </section>
  );
}
