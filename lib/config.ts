const num = (name: string, fallback: number) => {
  const n = Number(process.env[name]);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

const MB = 1024 * 1024;

export const config = {
  demoOn: process.env.DEMO_ON !== 'false',
  demoDays: num('DEMO_DAYS', 14),
  deleteAfterDays: 7,
  maxWeddings: num('MAX_WEDDINGS', 1),
  maxGuests: num('MAX_GUESTS', 10),
  maxTotalBytes: num('MAX_TOTAL_MB', 5120) * MB,
  maxFileBytes: num('MAX_FILE_MB', 500) * MB,
  maxPhotoBytes: 60 * MB,
  maxFiles: 500,
  partBytes: 10 * MB,
  // PRIVACY_MODE=old brings back the first version: guests see studio photos right away.
  onlyUs: process.env.PRIVACY_MODE !== 'old',
};

// Local mode keeps everything in the .data folder, so the app runs without any
// accounts. It is refused on a real server unless LOCAL_MODE=true is set.
export const localMode =
  !process.env.SUPABASE_URL &&
  !process.env.B2_BUCKET &&
  (process.env.NODE_ENV !== 'production' || process.env.LOCAL_MODE === 'true');

export function secret(name: 'APP_SECRET' | 'TEAM_PASSWORD'): string {
  const value = process.env[name];
  if (value) {
    if (name === 'APP_SECRET' && value.length < 32) throw new Error('APP_SECRET must have at least 32 characters');
    return value;
  }
  if (localMode) return name === 'APP_SECRET' ? 'local-only-secret-not-for-a-real-server' : 'demo';
  throw new Error(`${name} is missing`);
}

export type DemoWedding = { created_at: string };

export function daysLeft(w: DemoWedding, now = Date.now()) {
  const end = new Date(w.created_at).getTime() + config.demoDays * 86400000;
  return Math.max(0, Math.ceil((end - now) / 86400000));
}
export const demoOver = (w: DemoWedding) => !config.demoOn || daysLeft(w) === 0;
