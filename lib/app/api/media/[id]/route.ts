import { config } from '@/lib/config';
import { db, one } from '@/lib/db';
import { withCorner, withName } from '@/lib/images';
import { canSave, canSee, fail, isOpen, isOwn, log, need, Stop } from '@/lib/server';
import { copies, files } from '@/lib/storage';

export const maxDuration = 60;

// /api/media/<file>?w=<wedding>&as=thumb|view|play|save  (&team=1 on the studio's screen)
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const q = new URL(req.url).searchParams;
    const as = q.get('as');
    const { w, viewer: v } = await need(q.get('w'), q.get('team') === '1');
    const f = /^[0-9a-f-]{36}$/.test(id) ? await one('files', { id, wedding_id: w.id }) : undefined;
    if (!f || !canSee(w, v, f)) throw new Stop('not_found', 404);
    const image = (body: Buffer) => new Response(new Uint8Array(body), { headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'private, no-store' } });
    const go = (url: string) => new Response(null, { status: 302, headers: { Location: url, 'Cache-Control': 'private, no-store' } });
    const opened = async () => {
      if (v.guestId && (await db().list('events', { file_id: f.id, guest_id: v.guestId, what: 'opened' })).length === 0) await log(w, v, 'opened', f.id);
    };

    if (as === 'save') {
      if (!canSave(w, v, f)) throw new Stop(w.stopped ? 'stopped' : 'not_allowed', 403);
      await log(w, v, 'saved', f.id);
      const photo = f.kind === 'photo';
      const saveAs = photo ? f.name.replace(/\.[^.]*$/, '') + '.jpg' : f.name;
      return go(await files().link(photo ? copies(f.key).save : f.key, { seconds: 300, mime: photo ? 'image/jpeg' : f.mime, saveAs }));
    }
    if (as === 'play' && f.kind === 'video') { await opened(); return go(await files().link(f.key, { seconds: 1800, mime: f.mime })); }
    if (f.kind !== 'photo') throw new Stop('bad_request');
    const mark = v.role === 'guest' && !isOpen(w, f) && !isOwn(v, f);
    if (as === 'thumb') {
      const thumb = await files().get(copies(f.key).thumb);
      return image(mark && config.onlyUs ? await withCorner(thumb, v.who) : thumb);
    }
    if (as === 'view') {
      await opened();
      const view = await files().get(copies(f.key).view);
      return image(mark ? await withName(view, v.who, config.onlyUs ? 1000 : 1600) : view);
    }
    throw new Stop('bad_request');
  } catch (e) { return fail(e); }
}
