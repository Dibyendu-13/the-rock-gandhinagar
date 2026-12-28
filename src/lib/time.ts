import { site } from '@/config/site';

const mins = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};

export const clock = (t: string | number) => {
  const total = typeof t === 'number' ? t : mins(t);
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, '0')}` : ''} ${h < 12 ? 'am' : 'pm'}`;
};

/** Minutes past midnight and ISO date in Gandhinagar, wherever the visitor is. */
export function indiaNow(now = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata', hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
    }).formatToParts(now).map((x) => [x.type, x.value]),
  );
  return { date: `${p.year}-${p.month}-${p.day}`, minutes: Number(p.hour) * 60 + Number(p.minute) };
}

export function openStatus(minutes: number) {
  for (const s of site.services) {
    if (minutes >= mins(s.opens) && minutes < mins(s.closes)) return { open: true, text: `Open now for ${s.name.toLowerCase()}, until ${clock(s.closes)}` };
    if (minutes < mins(s.opens)) return { open: false, text: `Closed now. ${s.name} starts at ${clock(s.opens)}` };
  }
  return { open: false, text: `Closed now. Lunch starts tomorrow at ${clock(site.services[0].opens)}` };
}

/** Half-hour arrival times, the last one an hour before closing. */
export const slots = (id: string, after = -1) => {
  const s = site.services.find((x) => x.id === id) ?? site.services[1];
  const out: number[] = [];
  for (let t = mins(s.opens); t <= mins(s.closes) - 60; t += 30) if (t > after) out.push(t);
  return out;
};
