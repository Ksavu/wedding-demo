// Local mode only: stands in for Backblaze while you try the app on your computer.
import fs from 'node:fs';
import path from 'node:path';
import { localMode } from '@/lib/config';
import { verify } from '@/lib/sign';
import { localPath } from '@/lib/storage';

const no = () => new Response('Not found', { status: 404 });
const token = <T,>(req: Request) => (localMode ? verify<T>(new URL(req.url).searchParams.get('t')) : null);

export async function PUT(req: Request) {
  const t = token<{ put?: string }>(req);
  if (!t?.put) return no();
  const p = localPath(`parts/${t.put}`);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, Buffer.from(await req.arrayBuffer()));
  return new Response(null);
}
export async function GET(req: Request) {
  const t = token<{ get?: string; mime: string; cd: string }>(req);
  if (!t?.get || !fs.existsSync(localPath(t.get))) return no();
  const data = fs.readFileSync(localPath(t.get));
  const headers: Record<string, string> = { 'Content-Type': t.mime, 'Content-Disposition': t.cd, 'Cache-Control': 'private, no-store', 'Accept-Ranges': 'bytes' };
  const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') ?? '');
  if (!m) return new Response(new Uint8Array(data), { headers });
  const from = Number(m[1]), to = Math.min(m[2] ? Number(m[2]) : data.length - 1, data.length - 1);
  if (from > to) return new Response(null, { status: 416 });
  return new Response(new Uint8Array(data.subarray(from, to + 1)), { status: 206, headers: { ...headers, 'Content-Range': `bytes ${from}-${to}/${data.length}` } });
}
