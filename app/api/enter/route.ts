import { cookies } from 'next/headers';
import { config, demoOver } from '@/lib/config';
import { db, one } from '@/lib/db';
import { failed, guard, handle, ip, signIn, signOut, Stop, visitor } from '@/lib/server';
import { same } from '@/lib/sign';

export const POST = handle(async (b) => {
  const w = typeof b.slug === 'string' ? await one('weddings', { slug: b.slug }) : undefined;
  if (!w) throw new Stop('not_found', 404);
  if (b.type === 'leave') return signOut(`w_${w.slug}`);
  if (demoOver(w)) throw new Stop('demo_over', 410);
  const pin = typeof b.pin === 'string' ? b.pin.trim() : '';
  const keys: [string, number][] = [[`pin:${w.slug}:${await ip()}`, 8], [`pin:${w.slug}`, 60]];
  await guard(keys);
  const couple = b.type === 'couple';
  if (!same(pin, couple ? w.couple_code : w.pin)) { await failed(keys); throw new Stop('wrong_pin', 401); }
  if (couple) return signIn(`w_${w.slug}`, { role: 'couple', w: w.id });

  const email = typeof b.email === 'string' ? b.email.trim().toLowerCase() : '';
  if (email.length > 80 || !/^[a-z0-9._%+'-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email)) throw new Stop('bad_email');
  if (b.agree !== true) throw new Stop('need_agree');
  if (w.hidden) throw new Stop('closed', 403);
  // Someone who was frozen on this phone can't come back under another email.
  const before = (await cookies()).get(`w_${w.slug}`) && (await visitor(w));
  if (before && before.role === 'guest' && before.frozen) throw new Stop('frozen', 403);
  const guests = await db().list('guests', { wedding_id: w.id });
  let guest = guests.find((g) => g.email === email);
  if (guest?.frozen) throw new Stop('frozen', 403);
  if (!guest) {
    if (guests.length >= config.maxGuests) throw new Stop('guests_full', 403);
    guest = await db().insert('guests', { wedding_id: w.id, email });
    await db().insert('events', { wedding_id: w.id, guest_id: guest.id, who: email, what: 'accepted rules v1' });
  }
  await signIn(`w_${w.slug}`, { role: 'guest', w: w.id, g: guest.id });
});
