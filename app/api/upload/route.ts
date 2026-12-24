import { randomUUID } from 'node:crypto';
import { config } from '@/lib/config';
import { db, one } from '@/lib/db';
import { makeCopies } from '@/lib/images';
import { handle, log, need, Stop } from '@/lib/server';
import { copies, files, removeAll } from '@/lib/storage';

export const maxDuration = 60;

const TYPES: Record<string, 'photo' | 'video'> = {
  'image/jpeg': 'photo', 'image/png': 'photo', 'image/webp': 'photo', 'video/mp4': 'video', 'video/quicktime': 'video', 'video/webm': 'video',
};

export const POST = handle(async (b) => {
  const { w, viewer: v } = await need(b.slug, b.team === true);
  if (v.role === 'couple') throw new Stop('not_allowed', 403);

  if (b.type === 'start') {
    const kind = TYPES[String(b.mime)];
    const size = Number(b.size);
    const name = String(b.name ?? '').replace(/[\u0000-\u001f\u007f/\\]/g, '_').slice(-120);
    if (!kind) throw new Stop('bad_type');
    if (!name || !Number.isSafeInteger(size) || size < 1) throw new Stop('bad_request');
    if (size > (kind === 'photo' ? config.maxPhotoBytes : config.maxFileBytes)) throw new Stop('too_big');
    const all = await db().list('files', { wedding_id: w.id });
    if (all.length >= config.maxFiles || all.reduce((n, f) => n + Number(f.size), 0) + size > config.maxTotalBytes) throw new Stop('demo_full', 403);
    const id = randomUUID(), key = `${w.id}/${id}`, mime = String(b.mime);
    const upload_id = await files().start(key, mime);
    await db().insert('files', { id, wedding_id: w.id, guest_id: v.guestId, owner: v.role === 'team' ? 'studio' : 'guest', kind, name, size, mime, key, upload_id });
    return { id, partBytes: config.partBytes, urls: await files().partUrls(key, upload_id, Math.ceil(size / config.partBytes)) };
  }

  const f = typeof b.id === 'string' && /^[0-9a-f-]{36}$/.test(b.id) ? await one('files', { id: b.id, wedding_id: w.id }) : undefined;
  const mine = f && f.owner === (v.role === 'team' ? 'studio' : 'guest') && f.guest_id === v.guestId;
  if (!f || !mine || !f.upload_id || f.status !== 'uploading') throw new Stop('not_found', 404);
  const drop = async () => { await removeAll(f); await db().remove('files', { id: f.id }); };

  if (b.type === 'cancel') return drop();
  if (b.type !== 'finish') throw new Stop('bad_request');

  const size = await files().finish(f.key, f.upload_id, Math.ceil(Number(f.size) / config.partBytes));
  if (size !== Number(f.size)) { await drop(); throw new Stop('upload_failed'); }
  if (f.kind === 'photo') {
    let made;
    try { made = await makeCopies(await files().get(f.key)); }
    catch (e) { console.warn('Photo could not be read', e); await drop(); throw new Stop('bad_type'); }
    const c = copies(f.key);
    await Promise.all([files().put(c.thumb, made.thumb, 'image/webp'), files().put(c.view, made.view, 'image/webp'), files().put(c.save, made.save, 'image/jpeg')]);
  }
  await db().update('files', { id: f.id }, { status: 'ready', upload_id: null });
  await log(w, v, 'uploaded', f.id);
});
