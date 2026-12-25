import { config } from '@/lib/config';
import { db, one, type Privacy } from '@/lib/db';
import { handle, log, need, stateFor, Stop } from '@/lib/server';
import { removeAll } from '@/lib/storage';

const privacy = (v: unknown): Privacy => { if (v !== 'private' && v !== 'open' && !(v === 'us' && config.onlyUs)) throw new Stop('bad_request'); return v; };
const flag = (v: unknown): boolean => { if (typeof v !== 'boolean') throw new Stop('bad_request'); return v; };

export const POST = handle(async (b) => {
  const { w, viewer: v } = await need(b.slug, b.team === true);
  const team = v.role === 'team', couple = v.role === 'couple';
  if (!team && !couple) throw new Stop('not_allowed', 403);
  const only = (ok: boolean) => { if (!ok) throw new Stop('not_allowed', 403); };
  const file = async () => {
    const f = typeof b.id === 'string' && /^[0-9a-f-]{36}$/.test(b.id) ? await one('files', { id: b.id, wedding_id: w.id }) : undefined;
    if (!f) throw new Stop('not_found', 404);
    return f;
  };
  const wedding = (patch: Partial<typeof w>) => db().update('weddings', { id: w.id }, patch);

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
    case 'reportDone': only(team); if (typeof b.id === 'string' && /^[0-9a-f-]{36}$/.test(b.id)) await db().update('reports', { id: b.id, wedding_id: w.id }, { done: true }); break;
    case 'delete': { only(team); const f = await file(); await removeAll(f); await db().remove('files', { id: f.id }); await log(w, v, `deleted ${f.name}`); break; }
    case 'hide': { const f = await file(); await db().update('files', { id: f.id }, { hidden: flag(b.on) }); await log(w, v, b.on ? 'hid' : 'showed', f.id); break; }
    case 'privacy': {
      only(couple);
      if (!w.social_allowed && (b.photos === 'open' || b.videos === 'open')) throw new Stop('social_blocked', 403);
      const photos = privacy(b.photos), videos = privacy(b.videos);
      await wedding({ photos_privacy: photos, videos_privacy: videos });
      // A new choice for all photos replaces the choices made one by one.
      if (photos !== w.photos_privacy) await db().update('files', { wedding_id: w.id, owner: 'studio', kind: 'photo' }, { privacy: null });
      if (videos !== w.videos_privacy) await db().update('files', { wedding_id: w.id, owner: 'studio', kind: 'video' }, { privacy: null });
      await log(w, v, `privacy: photos ${photos}, video ${videos}`);
      break;
    }
    case 'filePrivacy': {
      only(couple);
      const f = await file();
      if (f.owner !== 'studio') throw new Stop('not_allowed', 403);
      if (!w.social_allowed && b.value === 'open') throw new Stop('social_blocked', 403);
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
