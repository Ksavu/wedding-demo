import { createHmac, createHash, timingSafeEqual, randomInt } from 'node:crypto';
import { secret } from './config';

const mac = (body: string) => createHmac('sha256', secret('APP_SECRET')).update(body).digest('base64url');

export function sign(data: object, seconds: number) {
  const body = Buffer.from(JSON.stringify({ ...data, exp: Date.now() + seconds * 1000 })).toString('base64url');
  return `${body}.${mac(body)}`;
}

export function verify<T>(token: string | undefined | null): T | null {
  const [body, given] = (token ?? '').split('.');
  if (!body || !given || !same(given, mac(body))) return null;
  try {
    const data = JSON.parse(Buffer.from(body, 'base64url').toString());
    return data.exp > Date.now() ? data : null;
  } catch { return null; }
}

export function same(a: string, b: string) {
  const h = (s: string) => createHash('sha256').update(s).digest();
  return timingSafeEqual(h(a), h(b));
}

export const digits = (n: number) => Array.from({ length: n }, () => randomInt(10)).join('');
export const code = (n: number) => Array.from({ length: n }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[randomInt(31)]).join('');
