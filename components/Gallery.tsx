'use client';
import { useEffect, useRef, useState } from 'react';
import type { AppState, FileView } from '@/lib/server';
import { locales } from '@/lib/text';
import { ACCEPT, api, BackButton, codeOf, Copy, DemoBar, errText, Jobs, Message, Play, Sheet, src, useLive, useText, useUploads } from './ui';
import { Arch, Dance, Flowers } from './Art';

export function Gallery({ slug, couple, name }: { slug: string; couple: boolean; name: string }) {
  const { t } = useText();
  const { data, setData, error, refresh } = useLive(() => api<AppState>('state', { slug }), 10);
  if (error === 'sign_in') return <Entry slug={slug} couple={couple} name={name} onIn={refresh} />;
  if (error === 'frozen') return <><DemoBar /><Message title={t.frozenTitle} text={t.frozenText} /></>;
  if (error === 'closed') return <><DemoBar /><Message title={t.closedTitle} text={t.closedText} /></>;
  if (error === 'demo_over') return <Message title={t.overTitle} text={t.overText} />;
  if (error === 'not_found') return <Message title={t.missingTitle} text={t.missingText} />;
  if (error) return <><DemoBar /><Message title={errText(t, error)} text="" /></>;
  if (!data) return <p className="message soft">{t.loading}</p>;
  if (couple !== (data.role === 'couple')) return <Entry slug={slug} couple={couple} name={name} onIn={refresh} />;
  return <div className="phone"><DemoBar days={data.daysLeft} />{data.role === 'couple' ? <Couple s={data} set={setData} /> : <GuestApp s={data} refresh={refresh} />}</div>;
}

function Entry({ slug, couple, name, onIn }: { slug: string; couple: boolean; name: string; onIn: () => void }) {
  const { t } = useText();
  const [pin, setPin] = useState('');
  const [email, setEmail] = useState('');
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couple && !agree) return setError('need_agree');
    setBusy(true);
    try { await api('enter', { slug, type: couple ? 'couple' : 'guest', pin, email, agree }); setError(''); onIn(); }
    catch (x) { setError(codeOf(x)); }
    setBusy(false);
  };
  if (error === 'frozen') return <><DemoBar /><Message title={t.frozenTitle} text={t.frozenText} /></>;
  if (error === 'closed') return <><DemoBar /><Message title={t.closedTitle} text={t.closedText} /></>;
  return <div className="phone"><DemoBar /><div className="hero"><Arch /></div>
    <form className="pad stack grow" onSubmit={go} noValidate>
      <div><h1>{name}</h1><p className="soft">{couple ? t.coupleIn : t.welcome}</p></div>
      <label>{couple ? t.coupleCode : t.pin}<input className="field code" inputMode="numeric" autoComplete="off" maxLength={couple ? 8 : 4} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} /></label>
      {!couple && <><label>{t.email}<input className="field" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label className="tick"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /><span>{t.rules}</span></label></>}
      <p className="bad line" role="alert">{error && errText(t, error)}</p>
      <button className="main bottom" disabled={busy}>{t.openGallery}</button>
    </form></div>;
}

function Tile({ f, slug, tag, tone, onClick, team }: { f: FileView; slug: string; tag: string; tone: string; onClick: () => void; team?: boolean }) {
  const { t } = useText();
  return <button className={`tile ${f.hidden ? 'dim' : ''}`} onClick={onClick} aria-label={`${f.kind === 'video' ? t.video : ''} ${f.name}, ${tag}`}>
    {f.kind === 'photo' ? <img src={src(slug, f.id, 'thumb', team)} alt="" loading="lazy" draggable={false} /> : <span className="vid"><Play /></span>}
    <span className={tone}>{tag}</span></button>;
}
export { Tile };

export function Media({ f, slug, mark, team }: { f: FileView; slug: string; mark?: string; team?: boolean }) {
  const stop = (e: React.SyntheticEvent) => { if (mark) e.preventDefault(); };
  return <div className="media" onContextMenu={stop}>
    {f.kind === 'photo' ? <img src={src(slug, f.id, 'view', team)} alt={f.name} draggable={!mark} className={mark ? 'nosave' : ''} />
      : <><video key={f.id} src={src(slug, f.id, 'play', team)} controls playsInline controlsList={mark ? 'nodownload nofullscreen' : undefined} disablePictureInPicture={!!mark} />{mark && <div className="mark" aria-hidden><span>{mark}</span><span>{mark}</span><span>{mark}</span></div>}</>}
  </div>;
}

// The text for TikTok or Instagram, ready to copy, and where to send it.
export function ReportHelp({ f, link, names, studio }: { f: FileView; link: string; names: string; studio: boolean }) {
  const { t, lang } = useText();
  const text = t.reportText({ link, names, studio, video: f.kind === 'video', closed: !f.open, added: new Date(f.added).toLocaleDateString(locales[lang], { day: 'numeric', month: 'long', year: 'numeric' }) });
  return <details className="help"><summary>{t.repTextTitle}</summary><div className="stack"><p>{t.proofTip}</p><p>{t.repTextNote}</p><pre>{text}</pre>
    <div className="links"><Copy text={text} label={t.copyText} /><a className="second small" href="https://www.tiktok.com/legal/report/privacy" target="_blank" rel="noopener noreferrer">{t.tiktokForm}</a>
      <a className="second small" href="https://help.instagram.com/contact/1024543072377373" target="_blank" rel="noopener noreferrer">{t.instaForm}</a></div></div></details>;
}

function GuestApp({ s, refresh }: { s: AppState; refresh: () => void }) {
  const { t } = useText();
  const [view, setView] = useState<'home' | 'gallery' | 'upload'>('home');
  const [tab, setTab] = useState<'all' | 'studio' | 'guests'>('all');
  const [cur, setCur] = useState<string | null>(null);
  const up = useUploads({ slug: s.slug }, refresh);
  const [asking, setAsking] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [removed, setRemoved] = useState(false);
  const pick = useRef<HTMLInputElement>(null);
  const shown = s.files.filter((f) => tab === 'all' || f.owner === (tab === 'studio' ? 'studio' : 'guest'));
  const at = shown.findIndex((f) => f.id === cur);
  useEffect(() => { scrollTo(0, 0); }, [view, cur]);
  const removeMe = async (id: string) => {
    try { await api('act', { slug: s.slug, type: 'removeMe', id }); setAsking(null); setCur(null); setRemoved(true); refresh(); } catch (e) { setError(codeOf(e)); }
  };

  if (at >= 0) {
    const f = shown[at];
    return <main className="viewer grow"><BackButton onClick={() => setCur(null)} label={t.gallery} />
      <Media f={f} slug={s.slug} mark={f.open || f.mine ? undefined : s.who} />
      <div className="row"><button className="quiet" disabled={at === 0} onClick={() => setCur(shown[at - 1].id)}>{t.prev}</button><button className="quiet" disabled={at === shown.length - 1} onClick={() => setCur(shown[at + 1].id)}>{t.next}</button></div>
      <p>{f.owner === 'guest' && `${t.guestNote} `}{f.open ? t.openNote : f.mine ? '' : t.privateNote}</p>
      <button className="quiet" onClick={() => { setError(''); setAsking(f.id); }}>{t.removeMe}</button>
      {f.canSave ? <a className="main gold bottom" href={src(s.slug, f.id, 'save')} download>{t.save}</a> : s.stopped && <p className="goldtext bottom">{t.paused}</p>}
      {asking === f.id && <Sheet onClose={() => setAsking(null)} label={t.removeMe}><h2>{t.removeAsk}</h2><p className="soft">{t.removeNote}</p><button className="main" onClick={() => removeMe(f.id)}>{t.removeYes}</button><button className="second" onClick={() => setAsking(null)}>{t.cancel}</button><p className="bad line" role="alert">{error && errText(t, error)}</p></Sheet>}
    </main>;
  }
  if (view === 'gallery') return <main className="pad grow"><BackButton onClick={() => setView('home')} label={t.back} /><h1>{t.gallery}</h1>
    <div className="tabs">{(['all', 'studio', 'guests'] as const).map((k) => <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)}>{t[k]}</button>)}</div>
    {s.stopped && <p className="warn">{t.paused}</p>}
    {removed && <p className="note" role="status">{t.removeDone}</p>}
    {s.soon && tab !== 'guests' && <p className="note">{t.soon}</p>}
    {shown.length === 0 && !(s.soon && tab !== 'guests') && <p className="soft empty">{t.nothing}</p>}
    <div className="grid">{shown.map((f) => <Tile key={f.id} f={f} slug={s.slug} onClick={() => { setRemoved(false); setCur(f.id); }} tag={f.open ? t.okShare : t.private} tone={f.open ? 'good' : 'soft'} />)}</div></main>;
  if (view === 'upload') {
    const ready = up.jobs.filter((j) => j.ready).length;
    return <main className="pad stack grow"><BackButton onClick={() => setView('home')} label={t.back} /><h1>{t.add}</h1>
      <input ref={pick} type="file" multiple accept={ACCEPT} hidden onChange={(e) => { if (e.target.files) up.add(e.target.files); e.target.value = ''; }} />
      {up.jobs.length === 0 ? <p className="soft">{t.addIntro}</p> : up.busy ? <p>{t.sending}</p> : ready > 0 && <div role="status"><h2>{t.thanks}</h2><p className="soft">{t.added(ready)}</p></div>}
      <Jobs jobs={up.jobs} />
      <div className="stack bottom">{!up.busy && ready > 0 && <button className="main" onClick={() => { up.clear(); setView('gallery'); }}>{t.seeGallery}</button>}
        <button className={up.jobs.length ? 'second' : 'main'} onClick={() => pick.current?.click()}>{up.jobs.length ? t.addMore : t.choose}</button></div></main>;
  }
  return <main className="pad stack grow"><div><h1>{s.name}</h1><p className="soft">{t.whatToDo}</p></div>
    <button className="big dark" onClick={() => setView('gallery')}><Dance /><span>{t.view}</span></button>
    <button className="big light" onClick={() => setView('upload')}><Flowers /><span>{t.add}</span></button></main>;
}

type P = 'us' | 'private' | 'open';
function Levels({ s, label, value, pick, free }: { s: AppState; label: string; value: P | null; pick: (p: P) => void; free?: boolean }) {
  const { t } = useText();
  const about = { us: t.usNote, private: s.levels.length === 3 ? t.privateDesc : '', open: s.levels.length === 3 ? t.openDesc : '' };
  return <fieldset><legend>{label}</legend><div className={s.levels.length === 3 ? 'three' : 'two'}>
    {s.levels.map((k) => <button type="button" key={k} disabled={k === 'open' && !free && !s.couple!.socialAllowed} aria-pressed={value === k} className="choice" onClick={() => pick(k)}>{t[k]}</button>)}</div>
    {s.levels.length === 3 && <p className="soft about" aria-live="polite">{value ? about[value] : ''}</p>}</fieldset>;
}
function Choice({ s, set, first }: { s: AppState; set: (s: AppState) => void; first: boolean }) {
  const { t } = useText();
  const c = s.couple!;
  const old = s.levels.length === 2;
  const start = (v: string | null): P | null => (!v ? (old ? 'private' : null) : v === 'us' && old ? 'private' : v === 'open' && !c.socialAllowed ? 'private' : (v as P));
  const [photos, setPhotos] = useState<P | null>(start(c.photos));
  const [videos, setVideos] = useState<P | null>(start(c.videos));
  const [guests, setGuests] = useState<P>((c.guests as P | null) ?? 'private');
  const [msg, setMsg] = useState<{ text: string; bad?: boolean }>({ text: '' });
  const save = async () => {
    if (!photos || !videos) return setMsg({ text: t.pickBoth, bad: true });
    try { set(await api<AppState>('act', { slug: s.slug, type: 'privacy', photos, videos, ...(old ? {} : { guests }) })); setMsg({ text: t.saved }); } catch (e) { setMsg({ text: errText(t, codeOf(e)), bad: true }); }
  };
  return <>{!c.socialAllowed && old && <p className="warn">{t.socialOff}</p>}
    <Levels s={s} label={t.photos} value={photos} pick={(p) => { setPhotos(p); setMsg({ text: '' }); }} />
    <Levels s={s} label={t.video} value={videos} pick={(p) => { setVideos(p); setMsg({ text: '' }); }} />
    {!old && <Levels s={s} free label={t.guestPhotos} value={guests} pick={(p) => { setGuests(p); setMsg({ text: '' }); }} />}
    {(photos === 'open' || videos === 'open' || (!old && guests === 'open')) && <p className="note">{t.openWarn}</p>}
    <p className={`line ${msg.bad ? 'bad' : 'good'}`} role="status">{msg.text}</p>
    <button className={first ? 'main bottom' : 'main'} onClick={save}>{first ? t.saveGo : t.saveChoice}</button></>;
}

function Couple({ s, set }: { s: AppState; set: (s: AppState) => void }) {
  const { t } = useText();
  const [view, setView] = useState<'gallery' | 'download' | 'privacy'>('gallery');
  const [cur, setCur] = useState<string | null>(null);
  const [step, setStep] = useState<'menu' | 'report' | 'sent'>('menu');
  const [link, setLink] = useState('');
  const [error, setError] = useState('');
  if (!s.couple!.photos) return <main className="pad stack grow"><div><h1>{s.levels.length === 3 ? t.askWho : t.ask}</h1><p className="soft">{s.levels.length === 3 ? t.askNew : t.askNote}</p></div><Choice s={s} set={set} first /></main>;
  const f = s.files.find((x) => x.id === cur);
  const act = async (body: object) => { try { set(await api<AppState>('act', { slug: s.slug, ...body })); setError(''); return true; } catch (e) { setError(codeOf(e)); return false; } };
  const show = (id: string | null) => { setCur(id); setStep('menu'); setLink(''); setError(''); };
  const tag = (x: FileView) => (x.hidden ? t.hiddenTag : x.owner === 'guest' ? (s.levels.length === 3 ? `${t.fromGuest} · ${t[x.level]}` : t.fromGuest) : t[x.level]);
  const gone = s.couple!.requests.map((r) => ({ ...r, f: s.files.find((x) => x.id === r.fileId) }));
  return <><main className="pad grow withnav"><h1>{view === 'gallery' ? s.name : t[view]}</h1>
    {s.stopped && view !== 'privacy' && <p className="warn">{t.paused}</p>}
    {view !== 'privacy' && s.files.length === 0 && <p className="soft empty">{t.nothing}</p>}
    {view === 'gallery' && gone.map((r) => r.f && <div className="report" key={r.id}><div className="reprow"><Tile f={{ ...r.f, hidden: false }} slug={s.slug} tag="" tone="" onClick={() => show(r.fileId)} /><div className="stack"><b>{t.reqTitle}</b><p className="wrap">{r.who}</p></div></div>
      <div className="links"><button className="second small" onClick={() => act({ type: 'reportDone', id: r.id })}>{t.keepHidden}</button><button className="second small" onClick={() => act({ type: 'reportDone', id: r.id, show: true })}>{t.showAgain}</button></div></div>)}
    {view === 'gallery' && s.files.length > 0 && <><p className="soft">{t.tapPhoto}</p><div className="grid">{s.files.map((x) => <Tile key={x.id} f={x} slug={s.slug} onClick={() => show(x.id)} tag={tag(x)} tone={x.hidden ? 'bad' : x.owner === 'studio' && x.open ? 'good' : 'soft'} />)}</div></>}
    {view === 'download' && s.files.length > 0 && <><p className="soft">{t.filesNote}</p><ul className="list">{s.files.map((x) => <li key={x.id}><div className="cut"><b>{x.name}</b><br /><span className="soft">{x.kind === 'video' ? t.video + ' · ' : ''}{(x.size / 1048576).toFixed(1)} MB</span></div>{x.canSave && <a className="second small" href={src(s.slug, x.id, 'save')} download>{t.download}</a>}</li>)}</ul></>}
    {view === 'privacy' && <div className="stack"><Choice key={`${s.couple!.photos}${s.couple!.videos}${s.couple!.guests}${s.couple!.socialAllowed}`} s={s} set={set} first={false} /><label className="tick topline"><input type="checkbox" checked={s.couple!.promo} onChange={(e) => act({ type: 'promo', on: e.target.checked })} /><span>{t.promo}</span></label></div>}
  </main>
  <nav className="nav" aria-label={t.gallery}>{(['gallery', 'download', 'privacy'] as const).map((k) => <button key={k} aria-current={view === k ? 'page' : undefined} onClick={() => { setView(k); scrollTo(0, 0); }}>{t[k]}</button>)}</nav>
  {f && <Sheet onClose={() => show(null)} label={f.name}>
    {step === 'menu' && <><Media f={f} slug={s.slug} /><h2 className="cut">{f.name}</h2>
      {!f.hidden && s.levels.length === 3 ? <Levels s={s} free={f.owner === 'guest'} label={t.whoOne} value={f.level} pick={(value) => act({ type: 'filePrivacy', id: f.id, value })} />
        : <button className="second" onClick={() => act({ type: 'hide', id: f.id, on: !f.hidden })}>{f.hidden ? t.show : t.hide}</button>}
      {f.owner === 'studio' && s.levels.length === 2 && s.couple!.socialAllowed && <button className="second" onClick={() => act({ type: 'filePrivacy', id: f.id, value: f.open ? 'private' : 'open' })}>{f.open ? t.makePrivate : t.letShare}</button>}
      <button className="second bad" onClick={() => setStep('report')}>{t.report}</button><button className="main" onClick={() => show(null)}>{t.done}</button></>}
    {step === 'report' && <><h2>{t.report}</h2><p className="soft">{t.reportNote}</p><label>{t.link}<input className="field" type="url" placeholder="https://" value={link} onChange={(e) => setLink(e.target.value)} /></label>
      <button className="main" onClick={async () => { if (await act({ type: 'report', id: f.id, link })) setStep('sent'); }}>{t.sendReport}</button><button className="second" onClick={() => setStep('menu')}>{t.cancel}</button></>}
    {step === 'sent' && <><h2>{t.reportSent}</h2><p className="soft">{t.reportSentText}</p><ReportHelp f={f} link={link.trim()} names={s.name} studio={false} /><button className="main" onClick={() => show(null)}>{t.done}</button></>}
    <p className="bad line" role="alert">{error && errText(t, error)}</p></Sheet>}</>;
}
