import { secret, config, demoOver } from '@/lib/config';
import { db } from '@/lib/db';
import { failed, guard, handle, ip, isTeam, signIn, signOut, Stop } from '@/lib/server';
import { code, digits, same } from '@/lib/sign';

export const POST = handle(async (b) => {
  if (b.type === 'login') {
    const keys: [string, number][] = [[`team:${await ip()}`, 8], ['team', 60]];
    await guard(keys);
    if (typeof b.password !== 'string' || !same(b.password, secret('TEAM_PASSWORD'))) { await failed(keys); throw new Stop('wrong_password', 401); }
    await signIn('team', { role: 'team' });
    return;
  }
  if (b.type === 'logout') return signOut('team');
  if (!(await isTeam())) throw new Stop('sign_in', 401);
  const all = await db().list('weddings');
  if (b.type === 'list') return { weddings: all.map((w) => ({ slug: w.slug, over: demoOver(w) })), canCreate: config.demoOn && all.length < config.maxWeddings };
  if (b.type === 'create') {
    if (!config.demoOn) throw new Stop('demo_over', 410);
    if (all.length >= config.maxWeddings) throw new Stop('one_wedding', 403);
    const name = typeof b.name === 'string' ? b.name.trim().slice(0, 80) : '';
    const date = typeof b.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(b.date) && !Number.isNaN(Date.parse(b.date)) ? b.date : '';
    if (!name || !date) throw new Stop('need_names');
    const w = await db().insert('weddings', { name, wedding_date: date, slug: code(10), pin: digits(4), couple_code: digits(8) });
    return { slug: w.slug };
  }
  throw new Stop('bad_request');
});
