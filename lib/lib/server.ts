import { cookies, headers } from 'next/headers';
import { config, daysLeft, demoOver } from './config';
import { db, one, type FileRow, type Privacy, type Wedding } from './db';
import { removeAll } from './storage';
import { sign, verify } from './sign';

export class Stop extends Error {
  constructor(public code: string, public status = 400) { super(code); }
}

export type Viewer =
  | { role: 'team'; guestId: null; who: string }
  | { role: 'couple'; guestId: null; who: string }
  | { role: 'guest'; guestId: string; who: string; frozen: boolean };

const cookieOpts = { httpOnly: true, sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production' && process.env.LOCAL_MODE !== 'true', path: '/' };
const WEEKS = 30 * 86400;

export async function signIn(name: string, data: object) {
  (await cookies()).set(name, sign(data, WEEKS), { ...cookieOpts, maxAge: WEEKS });
}
export async function signOut(name: string) { (await cookies()).delete(name); }

export async function isTeam() {
  return verify<{ role: string }>((await cookies()).get('team')?.value)?.role === 'team';
}

export async function visitor(w: Wedding): Promise<Viewer | null> {
  const s = verify<{ role: string; w: string; g?: string }>((await cookies()).get(`w_${w.slug}`)?.value);
  if (!s || s.w !== w.id) return null;
  if (s.role === 'couple') return { role: 'couple', guestId: null, who: 'couple' };
  const g = s.g && (await one('guests', { id: s.g, wedding_id: w.id }));
  return g ? { role: 'guest', guestId: g.id, who: g.email, frozen: g.frozen } : null;
}

// asTeam: the studio's own screen. Without it, the person is a guest or the couple.
export async function need(slug: unknown, asTeam: boolean) {
  const w = typeof slug === 'string' ? await one('weddings', { slug }) : undefined;
  if (!w) throw new Stop('not_found', 404);
  if (demoOver(w)) throw new Stop('demo_over', 410);
  const viewer: Viewer | null = asTeam ? ((await isTeam()) ? { role: 'team', guestId: null, who: 'studio' } : null) : await visitor(w);
  if (!viewer) throw new Stop('sign_in', 401);
  if (viewer.role === 'guest' && viewer.frozen) throw new Stop('frozen', 403);
  if (viewer.role === 'guest' && w.hidden) throw new Stop('closed', 403);
  return { w, viewer };
}

// Who may use a file: 'us' = the couple and the studio, 'private' = guests may look, 'open' = guests may save.
export function level(w: Wedding, f: Pick<FileRow, 'owner' | 'privacy' | 'kind'>): Privacy {
  // Guest uploads: guests may look, until the couple decides otherwise.
  if (f.owner === 'guest') return config.onlyUs ? (f.privacy ?? w.guests_privacy ?? 'private') : 'open';
  const p = f.privacy ?? (f.kind === 'photo' ? w.photos_privacy : w.videos_privacy) ?? (config.onlyUs ? 'us' : 'private');
  if (p === 'us') return config.onlyUs ? 'us' : 'private';
  return p === 'open' && !w.social_allowed ? 'private' : p;
}
export const isOpen = (w: Wedding, f: Pick<FileRow, 'owner' | 'privacy' | 'kind'>) => level(w, f) === 'open';

export const isOwn = (v: Viewer, f: Pick<FileRow, 'guest_id'>) => !!f.guest_id && f.guest_id === v.guestId;
export const canSee = (w: Wedding, v: Viewer, f: FileRow) => f.status === 'ready' && (v.role !== 'guest' || (!f.hidden && (level(w, f) !== 'us' || isOwn(v, f))));
export function canSave(w: Wedding, v: Viewer, f: FileRow) {
  if (!canSee(w, v, f)) return false;
  if (v.role === 'team') return true;
  if (w.stopped) return false;
  return v.role === 'couple' || isOpen(w, f) || isOwn(v, f);
}

const WINDOW = 15 * 60000;
export async function guard(keys: [string, number][]) {
  for (const [key, max] of keys) {
    const recent = (await db().list('attempts', { key }, true)).filter((a) => Date.now() - new Date(a.created_at).getTime() < WINDOW);
    if (recent.length >= max) throw new Stop('too_many', 429);
  }
}
export const failed = async (keys: [string, number][]) => { for (const [key] of keys) await db().insert('attempts', { key }); };
export async function ip() { return ((await headers()).get('x-forwarded-for') ?? 'local').split(',')[0].trim(); }

export const log = (w: Wedding, v: Viewer, what: string, file_id: string | null = null, guest_id: string | null = v.guestId) =>
  db().insert('events', { wedding_id: w.id, who: v.who, what, file_id, guest_id });

// Wraps every API route: same-site check, JSON in, JSON out, clean errors.
export function handle(fn: (body: Record<string, unknown>) => Promise<unknown>) {
  return async (req: Request) => {
    try {
      const origin = req.headers.get('origin');
      if (origin && new URL(origin).host !== req.headers.get('host')) throw new Stop('bad_origin', 403);
      const body = await req.json().catch(() => null);
      if (!body || typeof body !== 'object') throw new Stop('bad_request');
      return Response.json((await fn(body)) ?? { ok: true }, { headers: { 'Cache-Control': 'no-store' } });
    } catch (e) { return fail(e); }
  };
}
export function fail(e: unknown) {
  if (e instanceof Stop) return Response.json({ error: e.code }, { status: e.status, headers: { 'Cache-Control': 'no-store' } });
  console.error(e);
  return Response.json({ error: 'server' }, { status: 500 });
}

const fileView = (w: Wedding, v: Viewer, f: FileRow) => ({
  id: f.id, kind: f.kind, name: f.name, size: Number(f.size), owner: f.owner, open: isOpen(w, f), level: level(w, f), hidden: f.hidden,
  canSave: canSave(w, v, f), mine: isOwn(v, f), added: f.created_at,
});
export type FileView = ReturnType<typeof fileView>;

export async function stateFor(w: Wedding, v: Viewer) {
  const all = await db().list('files', { wedding_id: w.id });
  const base = {
    role: v.role, who: v.who, slug: w.slug, name: w.name, date: String(w.wedding_date).slice(0, 10), stopped: w.stopped, daysLeft: daysLeft(w),
    maxFileBytes: config.maxFileBytes,
    levels: (config.onlyUs ? ['us', 'private', 'open'] : ['private', 'open']) as Privacy[],
    // Studio files exist, but the couple hasn't chosen yet.
    soon: config.onlyUs && !w.photos_privacy && all.some((f) => f.owner === 'studio' && f.status === 'ready'),
    files: all.filter((f) => canSee(w, v, f)).map((f) => fileView(w, v, f)),
    couple: null as null | { photos: string | null; videos: string | null; guests: string | null; promo: boolean; socialAllowed: boolean; requests: { id: string; fileId: string; who: string }[] },
    team: null as null | TeamState,
  };
  if (v.role === 'couple') base.couple = { photos: w.photos_privacy, videos: w.videos_privacy, guests: w.guests_privacy,
    requests: (await db().list('reports', { wedding_id: w.id })).filter((r) => r.kind === 'remove' && !r.done).map((r) => ({ id: r.id, fileId: r.file_id, who: r.who ?? '' })), promo: w.promo_ok, socialAllowed: w.social_allowed };
  if (v.role === 'team') {
    const [guests, events, reports] = await Promise.all([
      db().list('guests', { wedding_id: w.id }), db().list('events', { wedding_id: w.id }, true), db().list('reports', { wedding_id: w.id }, true)]);
    const count = (id: string, what: string) => events.filter((e) => e.guest_id === id && e.what === what).length;
    const seen = (fileId: string) => {
      const m = new Map<string, { who: string; saved: boolean }>();
      for (const e of events) if (e.file_id === fileId && e.guest_id && (e.what === 'opened' || e.what === 'saved')) {
        const x = m.get(e.guest_id) ?? { who: e.who, saved: false };
        m.set(e.guest_id, { who: x.who, saved: x.saved || e.what === 'saved' });
      }
      return [...m].map(([id, x]) => ({ id, ...x }));
    };
    base.team = {
      pin: w.pin, coupleCode: w.couple_code, hidden: w.hidden, socialAllowed: w.social_allowed, photos: w.photos_privacy, videos: w.videos_privacy, guestPhotos: w.guests_privacy, promo: w.promo_ok,
      used: all.reduce((n, f) => n + Number(f.size), 0), maxTotal: config.maxTotalBytes, maxGuests: config.maxGuests,
      guests: guests.map((g) => ({ id: g.id, email: g.email, frozen: g.frozen, saved: count(g.id, 'saved'), added: all.filter((f) => f.guest_id === g.id && f.status === 'ready').length })),
      reports: reports.filter((r) => !r.done).map((r) => ({ id: r.id, kind: r.kind, who: r.who ?? '', link: r.link, fileId: r.file_id, seen: seen(r.file_id) })),
    };
  }
  return base;
}
export type TeamState = {
  pin: string; coupleCode: string; hidden: boolean; socialAllowed: boolean; photos: string | null; videos: string | null; guestPhotos: string | null; promo: boolean;
  used: number; maxTotal: number; maxGuests: number;
  guests: { id: string; email: string; frozen: boolean; saved: number; added: number }[];
  reports: { id: string; kind: 'post' | 'remove'; who: string; link: string; fileId: string; seen: { id: string; who: string; saved: boolean }[] }[];
};
export type AppState = Awaited<ReturnType<typeof stateFor>>;

// Runs once a day: tidies up, and empties a demo 7 days after it ends.
export async function dailyClean(now = Date.now()) {
  const old = (iso: string, days: number) => now - new Date(iso).getTime() > days * 86400000;
  for (const a of await db().list('attempts')) if (old(a.created_at, 1)) await db().remove('attempts', { id: a.id });
  let removed = 0;
  for (const w of await db().list('weddings')) {
    const finished = old(w.created_at, config.demoDays + config.deleteAfterDays);
    for (const f of await db().list('files', { wedding_id: w.id })) {
      if (finished || (f.status === 'uploading' && old(f.created_at, 1))) {
        await removeAll(f);
        await db().remove('files', { id: f.id });
        removed++;
      }
    }
    // The wedding row stays, so an ended demo can't simply be started again.
    if (finished) { await db().remove('guests', { wedding_id: w.id }); await db().remove('events', { wedding_id: w.id }); }
  }
  return { removed };
}
