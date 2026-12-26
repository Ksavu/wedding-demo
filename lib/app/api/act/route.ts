import { config } from '@/lib/config';
import { db, one, type Privacy } from '@/lib/db';
import { canSee, handle, log, need, stateFor, Stop } from '@/lib/server';
import { removeAll } from '@/lib/storage';

const privacy = (v: unknown): Privacy => { if (v !== 'private' && v !== 'open' && !(v === 'us' && config.onlyUs)) throw new Stop('bad_request'); return v; };
const flag = (v: unknown): boolean => { if (typeof v !== 'boolean') throw new Stop('bad_request'); return v; };

export const POST = handle(async (b) => {
  const { w, viewer: v } = await need(b.slug, b.team === true);
  const team = v.role === 'team', couple = v.role === 'couple';
  const only = (ok: boolean) => { if (!ok) throw new Stop('not_allowed', 403); };
  const file = async () => {
    const f = typeof b.id === 'string' && /^[0-9a-f-]{36}$/.test(b.id) ? await one('files', { id: b.id, wedding_id: w.id }) : undefined;
    if (!f) throw new Stop('not_found', 404);
    return f;
  };
  const wedding = (patch: Partial<typeof w>) => db().update('weddings', { id: w.id }, patch);

  // The one thing a guest may do here: ask to be taken out of a photo. It is hidden at once.
  if (v.role === 'guest') {
    if (b.type !== 'removeMe') throw new Stop('not_allowed', 403);
    const f = await file();
    if (!canSee(w, v, f)) throw new Stop('not_found', 404);
    const asked = (await db().list('reports', { wedding_id: w.id, kind: 'remove', who: v.who }));
    if (asked.some((r) => r.file_id === f.id)) throw new Stop('asked_before', 403);
    if (asked.filter((r) => !r.done).length >= 5) throw new Stop('many_requests', 429);
    await db().insert('reports', { wedding_id: w.id, file_id: f.id, kind: 'remove', who: v.who, link: '' });
    await db().update('files', { id: f.id }, { hidden: true });
    await log(w, v, 'asked to be removed', f.id);
    return stateFor(w, v);
  }

  switch (b.type) {
    case 'stop': only(team); await wedding({ stopped: flag(b.on) }); await log(w, v, b.on ? 'stopped downloads' : 'allowed downloads'); break;
    case 'hideGallery': only(team); await wedding({ hidden: flag(b.on) }); await log(w, v, b.on ? 'hid gallery' : 'showed gallery'); break;
    case 'social': only(team); await wedding({ social_allowed: flag(b.on) }); await log(w, v, b.on ? 'allowed social media' : 'blocked social media'); break;
    case 'freeze': {
      only(team);
      const g = typeof b.id === 'string' && /^[0-9a-f-]{36}$/.test(b.id) ? await one('guests', { id: b.id, wedding_id: w.id }) : undefined;
      if (!g) throw new Stop('not_found', 404);
      await db().update('guests', { id: g.id }, { frozen: flag(b.on) });
      await log(w, v, b.on ? 'froze' : 'unfroze', null, g.id);
      break;
    }
    case 'reportDone': {
      const r = typeof b.id === 'string' && /^[0-9a-f-]{36}$/.test(b.id) ? await one('reports', { id: b.id, wedding_id: w.id }) : undefined;
      if (!r) throw new Stop('not_found', 404);
      only(team || r.kind === 'remove');
      if (r.kind === 'remove' && b.show === true) await db().update('files', { id: r.file_id }, { hidden: false });
      await db().update('reports', { id: r.id }, { done: true });
      await log(w, v, r.kind === 'remove' ? (b.show === true ? 'request declined' : 'request accepted') : 'report done', r.file_id);
      break;
    }
    case 'delete': { only(team); const f = await file(); await removeAll(f); await db().remove('files', { id: f.id }); await log(w, v, `deleted ${f.name}`); break; }
    case 'hide': { const f = await file(); await db().update('files', { id: f.id }, { hidden: flag(b.on) }); await log(w, v, b.on ? 'hid' : 'showed', f.id); break; }
    case 'privacy': {
      only(couple);
      if (!w.social_allowed && (b.photos === 'open' || b.videos === 'open')) throw new Stop('social_blocked', 403);
      const photos = privacy(b.photos), videos = privacy(b.videos);
      const guests = config.onlyUs && b.guests !== undefined ? privacy(b.guests) : w.guests_privacy;
      await wedding({ photos_privacy: photos, videos_privacy: videos, ...(guests !== w.guests_privacy ? { guests_privacy: guests } : {}) });
      if (guests !== w.guests_privacy) await db().update('files', { wedding_id: w.id, owner: 'guest' }, { privacy: null });
      // A new choice for all photos replaces the choices made one by one.
      if (photos !== w.photos_privacy) await db().update('files', { wedding_id: w.id, owner: 'studio', kind: 'photo' }, { privacy: null });
      if (videos !== w.videos_privacy) await db().update('files', { wedding_id: w.id, owner: 'studio', kind: 'video' }, { privacy: null });
      await log(w, v, `privacy: photos ${photos}, video ${videos}, guests ${guests ?? 'private'}`);
      break;
    }
    case 'filePrivacy': {
      only(couple);
      const f = await file();
      only(f.owner === 'studio' || config.onlyUs);
      if (f.owner === 'studio' && !w.social_allowed && b.value === 'open') throw new Stop('social_blocked', 403);
      await db().update('files', { id: f.id }, { privacy: privacy(b.value) });
      await log(w, v, `set ${b.value}`, f.id);
      break;
    }
    case 'promo': only(couple); await wedding({ promo_ok: flag(b.on) }); await log(w, v, b.on ? 'promotion yes' : 'promotion no'); break;
    case 'report': {
      only(couple);
      const f = await file();
      let link = '';
      try { const u = new URL(String(b.link).trim()); if (u.protocol === 'https:' || u.protocol === 'http:') link = u.href.slice(0, 500); } catch { /* checked below */ }
      if (!link) throw new Stop('bad_link');
      await db().insert('reports', { wedding_id: w.id, file_id: f.id, link });
      await db().update('files', { id: f.id }, { hidden: true });
      await log(w, v, 'reported', f.id);
      break;
    }
    default: throw new Stop('bad_request');
  }
  const fresh = await need(b.slug, team);
  return stateFor(fresh.w, fresh.viewer);
});
