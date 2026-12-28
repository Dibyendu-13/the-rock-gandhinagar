'use client';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { occasions, shown, site } from '@/config/site';
import { clock, indiaNow, slots } from '@/lib/time';

type Errors = Partial<Record<'date' | 'time' | 'name' | 'phone', string>>;

export function ReserveForm() {
  const q = useSearchParams();
  const [kind, setKind] = useState<'table' | 'banquet'>(q.get('for') === 'banquet' ? 'banquet' : 'table');
  const [occasion, setOccasion] = useState(occasions.includes(q.get('occasion') ?? '') ? q.get('occasion')! : occasions[0]);
  const [guests, setGuests] = useState(() => Math.min(999, Math.max(1, Number(q.get('guests')) || (kind === 'banquet' ? 60 : 2))));
  const [today, setToday] = useState('');
  const [nowMin, setNowMin] = useState(-1);
  const [date, setDate] = useState('');
  const [service, setService] = useState<string>('dinner');
  const [time, setTime] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState<'yes' | 'no' | null>(null);
  const result = useRef<HTMLHeadingElement>(null);
  const wa = shown(site.whatsapp);

  useEffect(() => { const n = indiaNow(); setToday(n.date); setNowMin(n.minutes); }, []);
  useEffect(() => { if (sent) { result.current?.focus(); scrollTo({ top: 0 }); } }, [sent]);

  const times = useMemo(() => slots(service, date && date === today ? nowMin : -1), [service, date, today, nowMin]);
  useEffect(() => { if (time !== null && !times.includes(time)) setTime(null); }, [times, time]);

  const nice = date && new Date(`${date}T12:00:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const message = [
    kind === 'banquet' ? `Banquet request: ${occasion}` : 'Table request',
    `Date: ${nice}`, `Time: ${time !== null ? clock(time) : ''}`, `Guests: ${guests}`, `Name: ${name.trim()}`, `Phone: ${phone.trim()}`,
    note.trim() && `Note: ${note.trim()}`,
  ].filter(Boolean).join('\n');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const x: Errors = {};
    if (!date) x.date = 'Choose a date.'; else if (date < today) x.date = 'That date has passed. Choose today or later.';
    if (time === null) x.time = 'Choose an arrival time.';
    if (!name.trim()) x.name = 'Enter the name for the booking.';
    if (!/^(\+?91)?[6-9]\d{9}$/.test(phone.replace(/[\s-]/g, ''))) x.phone = 'Enter a 10-digit Indian mobile number.';
    setErrors(x);
    const first = (['date', 'time', 'name', 'phone'] as const).find((k) => x[k]);
    if (first) document.getElementById(first)?.focus(); else setSent(true);
  };
  const copy = async () => { try { await navigator.clipboard.writeText(message); setCopied('yes'); } catch { setCopied('no'); } };
  const err = (k: keyof Errors) => errors[k] && <p id={`${k}-error`} className="mt-2 font-medium text-chilli">{errors[k]}</p>;
  const aria = (k: keyof Errors) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `${k}-error` : undefined });

  return (
    <div className="wrap grid gap-12 pb-28 pt-32 md:grid-cols-12 md:pt-44">
      <AnimatePresence mode="wait" initial={false}>
        {sent ? (
          <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="contents">
            <div className="md:col-span-6">
              <h1 ref={result} tabIndex={-1} className="t-xl outline-none">One step left.</h1>
              <p className="lede mt-8 max-w-[40ch]">Your request is ready but hasn&rsquo;t been sent. {wa ? 'Send it on WhatsApp, or call' : 'Call'} The Rock to confirm. The table is yours once they say yes.</p>
              <div className="mt-10 flex flex-wrap gap-3">
                {wa && <a className="btn btn-turmeric" target="_blank" rel="noreferrer" href={`https://wa.me/${wa}?text=${encodeURIComponent(message)}`}>Send on WhatsApp</a>}
                <a className="btn btn-dark" href={site.phone.href}>Call {site.phone.display}</a>
              </div>
            </div>
            <div className="self-start bg-chalk p-7 md:col-span-5 md:col-start-8 md:p-10" style={{ clipPath: 'polygon(0 0,93% 0,100% 6%,99% 96%,95% 100%,4% 100%,0 95%)' }}>
              <h2 className="t-md mb-5">Your request</h2>
              <p className="whitespace-pre-line break-words text-xl leading-relaxed">{message}</p>
              <div className="mt-8 flex flex-wrap gap-x-7 gap-y-2">
                <button className="link py-2" onClick={copy}>Copy request</button>
                <button className="link py-2" onClick={() => { setSent(false); setCopied(null); }}>Change details</button>
              </div>
              <p aria-live="polite" className="min-h-6 text-base">{copied === 'yes' ? 'Request copied.' : copied === 'no' ? 'Your browser blocked copying. Select the text above instead.' : ''}</p>
            </div>
          </motion.div>
        ) : (
          <motion.div key="form" exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="contents">
            <div className="md:col-span-5">
              <h1 className="t-xl md:sticky md:top-32">{kind === 'table' ? 'Book a table' : 'Plan a banquet'}</h1>
            </div>
            <form noValidate onSubmit={submit} className="space-y-10 md:col-span-6 md:col-start-7">
              <div role="group" aria-label="What are you booking?" className="flex gap-2">
                {(['table', 'banquet'] as const).map((k) => (
                  <button key={k} type="button" className="chip" aria-pressed={kind === k} onClick={() => { if (k !== kind) { setKind(k); setGuests(k === 'table' ? 2 : 60); } }}>{k === 'table' ? 'A table' : 'A banquet'}</button>
                ))}
              </div>
              {kind === 'banquet' && (
                <div>
                  <label htmlFor="occasion" className="font-medium">Occasion</label>
                  <select id="occasion" className="field" value={occasion} onChange={(e) => setOccasion(e.target.value)}>{occasions.map((o) => <option key={o}>{o}</option>)}</select>
                </div>
              )}
              <div className="grid gap-10 sm:grid-cols-2">
                <div>
                  <label htmlFor="date" className="font-medium">Date</label>
                  <input id="date" type="date" min={today} className="field" value={date} onChange={(e) => setDate(e.target.value)} {...aria('date')} />
                  {err('date')}
                </div>
                <div>
                  <label htmlFor="guests" className="font-medium">Guests</label>
                  <div className="flex items-center">
                    <button type="button" aria-label="Fewer guests" disabled={guests <= 1} className="chip w-12 !px-0 text-2xl disabled:opacity-40" onClick={() => setGuests((g) => Math.max(1, g - (kind === 'banquet' ? 5 : 1)))}>&minus;</button>
                    <input id="guests" inputMode="numeric" className="field text-center font-display !text-3xl" value={guests} onChange={(e) => setGuests(Math.min(999, Number(e.target.value.replace(/\D/g, '')) || 0))} onBlur={() => setGuests((g) => Math.max(1, g))} />
                    <button type="button" aria-label="More guests" className="chip w-12 !px-0 text-2xl" onClick={() => setGuests((g) => Math.min(999, g + (kind === 'banquet' ? 5 : 1)))}>+</button>
                  </div>
                </div>
              </div>
              <fieldset id="time" tabIndex={-1} className="outline-none" {...aria('time')}>
                <legend className="mb-3 font-medium">Arrival time</legend>
                <div className="mb-3 flex gap-6">
                  {site.services.map((s) => (
                    <label key={s.id} className="flex min-h-11 cursor-pointer items-center gap-2 text-xl"><input type="radio" name="service" className="h-5 w-5 accent-basalt" checked={service === s.id} onChange={() => setService(s.id)} />{s.name}</label>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  {times.map((t) => <button key={t} type="button" className="chip" aria-pressed={time === t} onClick={() => setTime(t)}>{clock(t)}</button>)}
                  {!times.length && <p>No {service} times left today. Choose another date.</p>}
                </div>
                {err('time')}
              </fieldset>
              <div className="grid gap-10 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="font-medium">Name</label>
                  <input id="name" autoComplete="name" className="field" value={name} onChange={(e) => setName(e.target.value)} {...aria('name')} />
                  {err('name')}
                </div>
                <div>
                  <label htmlFor="phone" className="font-medium">Mobile number</label>
                  <input id="phone" type="tel" autoComplete="tel" className="field" value={phone} onChange={(e) => setPhone(e.target.value)} {...aria('phone')} />
                  {err('phone')}
                </div>
              </div>
              <div>
                <label htmlFor="note" className="font-medium">Anything we should know? (optional)</label>
                <textarea id="note" rows={2} maxLength={400} className="field resize-y" placeholder="Allergies, high chair, a cake at nine" value={note} onChange={(e) => setNote(e.target.value)} />
              </div>
              <div>
                <button className="btn btn-dark w-full sm:w-auto">Review request</button>
                <p className="mt-4 max-w-[52ch] text-base">Your details stay in this browser until you send them.</p>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
