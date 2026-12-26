'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { texts, type Lang, type Text } from '@/lib/text';

const Ctx = createContext<{ t: Text; lang: Lang; setLang: (l: Lang) => void }>({ t: texts.en, lang: 'en', setLang: () => {} });
export const useText = () => useContext(Ctx);
export const errText = (t: Text, code: string) => t.err[code] ?? t.err.other;

export function Shell({ children }: { children: ReactNode }) {
  const [lang, set] = useState<Lang | null>(null);
  useEffect(() => {
    let l: string | null = null;
    try { l = localStorage.getItem('lang'); } catch { /* private window */ }
    set(l === 'nl' || l === 'fr' ? l : 'en');
  }, []);
  useEffect(() => { if (lang) document.documentElement.lang = lang; }, [lang]);
  if (!lang) return null;
  const setLang = (l: Lang) => { set(l); try { localStorage.setItem('lang', l); } catch { /* fine */ } };
  return <Ctx.Provider value={{ t: texts[lang], lang, setLang }}>{children}</Ctx.Provider>;
}

export function DemoBar({ days }: { days?: number }) {
  const { t, lang, setLang } = useText();
  return <div className="demobar"><span><b>{t.demo}</b>{days !== undefined && <> · {t.daysLeft(days)}</>}</span>
    <span className="langs">{([['en', 'English'], ['nl', 'Nederlands'], ['fr', 'Français']] as const).map(([l, name]) =>
      <button key={l} lang={l} aria-label={name} aria-pressed={lang === l} onClick={() => setLang(l)}>{l.toUpperCase()}</button>)}</span></div>;
}

export class ApiError extends Error { constructor(public code: string) { super(code); } }
export async function api<T = unknown>(path: string, body: object): Promise<T> {
  let r: Response;
  try { r = await fetch(`/api/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); }
  catch { throw new ApiError('offline'); }
  const data = await r.json().catch(() => ({ error: 'server' }));
  if (!r.ok) throw new ApiError(data.error ?? 'server');
  return data as T;
}
export const codeOf = (e: unknown) => (e instanceof ApiError ? e.code : 'server');

export function BackButton({ onClick, label }: { onClick: () => void; label: string }) {
  return <button className="back" onClick={onClick}><svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M14 4l-7 7 7 7" /></svg>{label}</button>;
}

export function Message({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return <main className="message"><h1>{title}</h1><p className="soft">{text}</p>{children}</main>;
}

export function Sheet({ onClose, label, children }: { onClose: () => void; label: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; d?.showModal(); return () => d?.close(); }, []);
  return <dialog ref={ref} aria-label={label} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === ref.current) onClose(); }}><div className="sheet">{children}</div></dialog>;
}

export const Play = () => <svg width="54" height="54" viewBox="0 0 54 54" aria-hidden><circle cx="27" cy="27" r="26" fill="#fff" fillOpacity=".92" /><path d="M22 17l16 10-16 10z" fill="#7A5C14" /></svg>;

// ---- uploads: 10 MB pieces, each tried again if the connection drops ----
export type Job = { id: number; name: string; done: number; error?: string; ready?: boolean };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
function putPart(url: string, blob: Blob, onBytes: (n: number) => void) {
  return new Promise<void>((ok, no) => {
    const x = new XMLHttpRequest();
    x.open('PUT', url);
    x.upload.onprogress = (e) => onBytes(e.loaded);
    x.onload = () => (x.status >= 200 && x.status < 300 ? ok() : no(new Error(String(x.status))));
    x.onerror = x.onabort = () => no(new Error('network'));
    x.send(blob);
  });
}
async function sendFile(file: File, who: { slug: string; team?: boolean }, onDone: (part: number) => void) {
  const start = await api<{ id: string; partBytes: number; urls: string[] }>('upload', { ...who, type: 'start', name: file.name, size: file.size, mime: file.type });
  const got = start.urls.map(() => 0);
  let next = 0;
  const worker = async () => {
    while (next < start.urls.length) {
      const i = next++;
      const blob = file.slice(i * start.partBytes, (i + 1) * start.partBytes);
      for (let tries = 0; ; tries++) {
        try {
          await putPart(start.urls[i], blob, (n) => { got[i] = Math.min(n, blob.size); onDone(got.reduce((a, b) => a + b, 0) / file.size); });
          got[i] = blob.size;
          break;
        } catch {
          got[i] = 0;
          if (tries >= 7) throw new ApiError('upload_failed');
          if (!navigator.onLine) await Promise.race([new Promise((r) => addEventListener('online', r, { once: true })), sleep(120000)]);
          await sleep(Math.min(30000, 1000 * 2 ** tries));
        }
      }
    }
  };
  try {
    await Promise.all([worker(), worker(), worker()]);
    await api('upload', { ...who, type: 'finish', id: start.id });
  } catch (e) {
    api('upload', { ...who, type: 'cancel', id: start.id }).catch(() => {});
    throw e;
  }
}

export function useUploads(who: { slug: string; team?: boolean }, onReady: () => void) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const n = useRef(0);
  const chain = useRef(Promise.resolve());
  const patch = (id: number, p: Partial<Job>) => setJobs((all) => all.map((j) => (j.id === id ? { ...j, ...p } : j)));
  const add = (list: FileList | File[]) => {
    for (const file of Array.from(list)) {
      const id = ++n.current;
      setJobs((all) => [...all, { id, name: file.name, done: 0 }]);
      chain.current = chain.current.then(async () => {
        try { await sendFile(file, who, (done) => patch(id, { done })); patch(id, { done: 1, ready: true }); onReady(); }
        catch (e) { patch(id, { error: codeOf(e) }); }
      });
    }
  };
  const busy = jobs.some((j) => !j.ready && !j.error);
  useEffect(() => {
    if (!busy) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener('beforeunload', warn);
    return () => removeEventListener('beforeunload', warn);
  }, [busy]);
  return { jobs, add, busy, clear: () => setJobs([]) };
}
export const ACCEPT = 'image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm';

export function Jobs({ jobs }: { jobs: Job[] }) {
  const { t } = useText();
  return <ul className="jobs" aria-live="off">{jobs.map((j) => <li key={j.id}>
    <div className="row"><span className="cut">{j.name}</span><span className={j.error ? 'bad' : 'soft'}>{j.error ? '' : j.ready ? t.done : `${Math.round(j.done * 100)}%`}</span></div>
    {j.error ? <p className="bad">{errText(t, j.error)}</p> : <div className="bar" role="progressbar" aria-label={j.name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(j.done * 100)}><i style={{ width: `${j.done * 100}%` }} className={j.ready ? 'ok' : ''} /></div>}
  </li>)}</ul>;
}

// Loads the gallery and refreshes it, so Stop and Freeze show up by themselves.
export function useLive<T>(load: () => Promise<T>, seconds: number) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const fn = useRef(load);
  fn.current = load;
  const refresh = useCallback(async () => {
    try { setData(await fn.current()); setError(''); }
    catch (e) {
      const c = codeOf(e);
      // A short break in the connection keeps what is already on screen.
      if (c === 'offline' || c === 'server') setData((d) => { if (!d) setError(c); return d; });
      else { setData(null); setError(c); }
    }
  }, []);
  useEffect(() => {
    refresh();
    const timer = setInterval(() => { if (!document.hidden) refresh(); }, seconds * 1000);
    const back = () => { if (!document.hidden) refresh(); };
    document.addEventListener('visibilitychange', back);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', back); };
  }, [refresh, seconds]);
  return { data, setData, error, setError, refresh };
}

export const src = (slug: string, id: string, as: string, team = false) => `/api/media/${id}?w=${slug}&as=${as}${team ? '&team=1' : ''}`;

export function Copy({ text, label }: { text: string; label: string }) {
  const { t } = useText();
  const [ok, setOk] = useState(false);
  return <button className="second small" onClick={async () => { try { await navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 2000); } catch { prompt(label, text); } }}>{ok ? t.copied : label}</button>;
}

