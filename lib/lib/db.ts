import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { localMode } from './config';

export type Privacy = 'us' | 'private' | 'open';
export type Wedding = {
  id: string; slug: string; name: string; wedding_date: string; pin: string; couple_code: string;
  stopped: boolean; hidden: boolean; social_allowed: boolean;
  photos_privacy: Privacy | null; videos_privacy: Privacy | null; guests_privacy: Privacy | null; promo_ok: boolean; created_at: string;
};
export type Guest = { id: string; wedding_id: string; email: string; frozen: boolean; rules_accepted_at: string; created_at: string };
export type FileRow = {
  id: string; wedding_id: string; guest_id: string | null; owner: 'studio' | 'guest'; kind: 'photo' | 'video';
  name: string; size: number; mime: string; key: string; upload_id: string | null; status: 'uploading' | 'ready';
  privacy: Privacy | null; hidden: boolean; created_at: string;
};
export type EventRow = { id: string; wedding_id: string; file_id: string | null; guest_id: string | null; who: string; what: string; created_at: string };
export type Report = { id: string; wedding_id: string; file_id: string; kind: 'post' | 'remove'; who: string | null; link: string; done: boolean; created_at: string };
export type Attempt = { id: string; key: string; created_at: string };

type Tables = { weddings: Wedding; guests: Guest; files: FileRow; events: EventRow; reports: Report; attempts: Attempt };
type Name = keyof Tables;
type Filter<T> = Partial<T>;

interface Store {
  list<K extends Name>(table: K, filter?: Filter<Tables[K]>, newestFirst?: boolean): Promise<Tables[K][]>;
  insert<K extends Name>(table: K, row: Partial<Tables[K]>): Promise<Tables[K]>;
  update<K extends Name>(table: K, filter: Filter<Tables[K]>, patch: Partial<Tables[K]>): Promise<void>;
  remove<K extends Name>(table: K, filter: Filter<Tables[K]>): Promise<void>;
}

class SupabaseStore implements Store {
  private c: SupabaseClient;
  constructor() {
    const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SECRET_KEY;
    if (!url || !key) throw new Error('SUPABASE_URL or SUPABASE_SECRET_KEY is missing');
    this.c = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  }
  async list<K extends Name>(table: K, filter: Filter<Tables[K]> = {}, newestFirst = false) {
    const { data, error } = await this.c.from(table).select('*').match(filter).order('created_at', { ascending: !newestFirst }).limit(1000);
    if (error) throw new Error(`${table}: ${error.message}`);
    return data as Tables[K][];
  }
  async insert<K extends Name>(table: K, row: Partial<Tables[K]>) {
    const { data, error } = await this.c.from(table).insert(row as never).select('*').single();
    if (error) throw new Error(`${table}: ${error.message}`);
    return data as Tables[K];
  }
  async update<K extends Name>(table: K, filter: Filter<Tables[K]>, patch: Partial<Tables[K]>) {
    const { error } = await this.c.from(table).update(patch as never).match(filter);
    if (error) throw new Error(`${table}: ${error.message}`);
  }
  async remove<K extends Name>(table: K, filter: Filter<Tables[K]>) {
    if (Object.keys(filter).length === 0) throw new Error('Refusing to empty a table');
    const { error } = await this.c.from(table).delete().match(filter);
    if (error) throw new Error(`${table}: ${error.message}`);
  }
}

const DEFAULTS: { [K in Name]: Partial<Tables[K]> } = {
  weddings: { stopped: false, hidden: false, social_allowed: true, photos_privacy: null, videos_privacy: null, guests_privacy: null, promo_ok: false },
  guests: { frozen: false },
  files: { guest_id: null, upload_id: null, status: 'uploading', privacy: null, hidden: false },
  events: { file_id: null, guest_id: null },
  reports: { done: false, kind: 'post', who: null },
  attempts: {},
};

// Local mode only: one JSON file, read and written in one go.
class JsonStore implements Store {
  private file = path.join(process.cwd(), '.data', 'db.json');
  private read(): { [K in Name]: Tables[K][] } {
    try { return JSON.parse(fs.readFileSync(this.file, 'utf8')); }
    catch { return { weddings: [], guests: [], files: [], events: [], reports: [], attempts: [] }; }
  }
  private write(d: unknown) {
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    fs.writeFileSync(this.file, JSON.stringify(d, null, 1));
  }
  private hit(row: object, filter: object) {
    return Object.entries(filter).every(([k, v]) => (row as Record<string, unknown>)[k] === v);
  }
  async list<K extends Name>(table: K, filter: Filter<Tables[K]> = {}, newestFirst = false) {
    const rows = this.read()[table].filter((r) => this.hit(r, filter));
    return (newestFirst ? rows.reverse() : rows).slice(0, 1000) as Tables[K][];
  }
  async insert<K extends Name>(table: K, row: Partial<Tables[K]>) {
    const d = this.read();
    const now = new Date().toISOString();
    const full = { id: randomUUID(), created_at: now, ...(table === 'guests' ? { rules_accepted_at: now } : {}), ...DEFAULTS[table], ...row } as unknown as Tables[K];
    (d[table] as Tables[K][]).push(full);
    this.write(d);
    return full;
  }
  async update<K extends Name>(table: K, filter: Filter<Tables[K]>, patch: Partial<Tables[K]>) {
    const d = this.read();
    for (const r of d[table]) if (this.hit(r, filter)) Object.assign(r, patch);
    this.write(d);
  }
  async remove<K extends Name>(table: K, filter: Filter<Tables[K]>) {
    if (Object.keys(filter).length === 0) throw new Error('Refusing to empty a table');
    const d = this.read() as Record<Name, { id: string; wedding_id?: string; file_id?: string }[]>;
    const gone = new Set(d[table].filter((r) => this.hit(r, filter)).map((r) => r.id));
    d[table] = d[table].filter((r) => !gone.has(r.id));
    if (table === 'weddings') for (const t of ['guests', 'files', 'events', 'reports'] as const) d[t] = d[t].filter((r) => !gone.has(r.wedding_id!));
    if (table === 'files') for (const t of ['events', 'reports'] as const) d[t] = d[t].filter((r) => !gone.has(r.file_id!));
    this.write(d);
  }
}

let store: Store | undefined;
export const db = (): Store => (store ??= localMode ? new JsonStore() : new SupabaseStore());
export const one = async <K extends Name>(table: K, filter: Filter<Tables[K]>): Promise<Tables[K] | undefined> => (await db().list(table, filter))[0];
