'use client';
import { useEffect, useRef, useState } from 'react';
import type { AppState, FileView } from '@/lib/server';
import { locales } from '@/lib/text';
import { ACCEPT, api, BackButton, codeOf, Copy, DemoBar, errText, Icon, Jobs, Logo, Message, Play, Sheet, src, Top, useLive, useText, useUploads } from './ui';
import { brand } from '@/lib/brand';
import { Intro, Lights } from './Art';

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
  return <div className="phone"><DemoBar /><div className={`hero ${brand.intro.length ? 'pics' : ''}`}><Intro /></div>
    <form className="entry grow" onSubmit={go} noValidate>
      <div className="welcome"><Logo width={190} /><p className="eyebrow">{t.presents(brand.name)}</p><h1>{name}</h1><p className="soft">{couple ? t.coupleIn : t.heroNote}</p></div>
      <div className="card stack">
        <label>{couple ? t.coupleCode : t.pin}<span className="with"><Icon n="key" /><input className="field code" inputMode="numeric" autoComplete="off" maxLength={couple ? 8 : 4} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} /></span></label>
        {!couple && <><label>{t.email}<span className="with"><Icon n="mail" /><input className="field" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></span></label>
          <label className="tick"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /><span>{t.rules}</span></label></>}
        {error && <p className="bad" role="alert">{errText(t, error)}</p>}
        <button className="main" disabled={busy}>{t.openGallery}</button>
      </div>
    </form></div>;
}

function Tile({ f, slug, tag, tone, onClick, team }: { f: FileView; slug: string; tag: string; tone: string; onClick: () => void; team?: boolean }) {
  const { t } = useText();
  return <div className={`tile ${f.hidden ? 'dim' : ''}`}><button onClick={onClick} aria-label={`${f.kind === 'video' ? `${t.video} ` : ''}${f.name}${tag ? `, ${tag}` : ''}`}>
    {f.kind === 'photo' ? <img src={src(slug, f.id, 'thumb', team)} alt="" loading="lazy" draggable={false} /> : <span className="vid"><Play /></span>}</button>
    {tag && <div className="cap"><div className="cut"><span className="nm">{f.name.replace(/\.[^.]*$/, '')}</span><span className={tone}>{tag}</span></div>
      {f.canSave && !team && <a href={src(slug, f.id, 'save')} download aria-label={`${t.download} ${f.name}`}><Icon n="save" /></a>}</div>}</div>;
}

// The big card with the names, over an Open photo when there is one.
function Suite({ s }: { s: AppState }) {
  const { t, lang } = useText();
  const pic = s.files.find((f) => f.owner === 'studio' && f.kind === 'photo' && !f.hidden && (s.role === 'couple' || f.open));
  return <div className="suite">{pic ? <img src={src(s.slug, pic.id, 'thumb')} alt="" /> : brand.card ? <img src={brand.card} alt="" /> : <Lights />}<div><p className="eyebrow">{t.privateGallery}</p><h1>{s.name}</h1>
    <p className="soft">{new Date(`${s.date}T12:00:00`).toLocaleDateString(locales[lang], { day: 'numeric', month: 'long', year: 'numeric' })}</p></div></div>;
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
  const [tab, setTab] = useState<'all' | 'videosN' | 'studio' | 'guests'>('all');
  const [cur, setCur] = useState<string | null>(null);
  const up = useUploads({ slug: s.slug }, refresh);
  const [asking, setAsking] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [removed, setRemoved] = useState(false);
  const pick = useRef<HTMLInputElement>(null);
  const shown = s.files.filter((f) => tab === 'all' || (tab === 'videosN' ? f.kind === 'video' : f.owner === (tab === 'studio' ? 'studio' : 'guest')));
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
  if (view === 'gallery') return <><Top title={t.gallery} side={<span className="mono">{s.files.length}</span>} /><main className="pad grow"><BackButton onClick={() => setView('home')} label={t.back} />
    <div className="tabs">{(['all', 'videosN', 'studio', 'guests'] as const).map((k) => <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)}>{t[k]}</button>)}</div>
    {s.stopped && <p className="warn">{t.paused}</p>}
    {removed && <p className="note" role="status">{t.removeDone}</p>}
    {s.soon && tab !== 'guests' && <p className="note">{t.soon}</p>}
    {shown.length === 0 && !(s.soon && tab !== 'guests') && <p className="soft empty">{t.nothing}</p>}
    <div className="grid">{shown.map((f) => <Tile key={f.id} f={f} slug={s.slug} onClick={() => { setRemoved(false); setCur(f.id); }} tag={f.open ? t.okShare : t.private} tone={f.open ? 'good' : 'soft'} />)}</div></main></>;
  if (view === 'upload') {
    const ready = up.jobs.filter((j) => j.ready).length;
    return <><Top title={t.add} /><main className="pad stack grow"><BackButton onClick={() => setView('home')} label={t.back} />
      <input ref={pick} type="file" multiple accept={ACCEPT} hidden onChange={(e) => { if (e.target.files) up.add(e.target.files); e.target.value = ''; }} />
      {up.jobs.length === 0 ? <p className="soft">{t.addIntro}</p> : up.busy ? <p>{t.sending}</p> : ready > 0 && <div role="status"><h2>{t.thanks}</h2><p className="soft">{t.added(ready)}</p></div>}
      <Jobs jobs={up.jobs} />
      <div className="stack bottom">{!up.busy && ready > 0 && <button className="main" onClick={() => { up.clear(); setView('gallery'); }}>{t.seeGallery}</button>}
        <button className={up.jobs.length ? 'second' : 'main'} onClick={() => pick.current?.click()}>{up.jobs.length ? t.addMore : t.choose}</button></div></main></>;
  }
  const open = (k: typeof tab) => { setTab(k); setView('gallery'); };
  const film = s.files.find((f) => f.owner === 'studio' && f.kind === 'video');
  const stats = [['photo', t.photos, 'all', s.files.filter((f) => f.kind === 'photo').length], ['video', t.videosN, 'videosN', s.files.filter((f) => f.kind === 'video').length], ['people', t.guests, 'guests', s.files.filter((f) => f.owner === 'guest').length]] as const;
  return <><Top /><main className="pad stack grow"><Suite s={s} />
    <div className="stats">{stats.map(([icon, label, k, n]) => <button key={k} onClick={() => open(k)}><Icon n={icon} /><b>{n}</b><span>{label}</span></button>)}</div>
    {s.soon && <p className="note">{t.soon}</p>}
    {film && <button className="film" onClick={() => { setTab('all'); setView('gallery'); setCur(film.id); }}><Play /><span className="cut"><b>{t.film}</b><span className="soft">{film.name.replace(/\.[^.]*$/, '')}</span></span><span className="goldtext">{t.watch}</span></button>}
    <div className="stack bottom"><button className="main big" onClick={() => open('all')}>{t.view}</button><button className="second big" onClick={() => setView('upload')}><Icon n="add" />{t.add}</button></div></main></>;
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
  if (!s.couple!.photos) return <><Top /><main className="pad stack grow"><div><h1>{s.levels.length === 3 ? t.askWho : t.ask}</h1><p className="soft">{s.levels.length === 3 ? t.askNew : t.askNote}</p></div><Choice s={s} set={set} first /></main></>;
  const f = s.files.find((x) => x.id === cur);
  const act = async (body: object) => { try { set(await api<AppState>('act', { slug: s.slug, ...body })); setError(''); return true; } catch (e) { setError(codeOf(e)); return false; } };
  const show = (id: string | null) => { setCur(id); setStep('menu'); setLink(''); setError(''); };
  const tag = (x: FileView) => (x.hidden ? t.hiddenTag : x.owner === 'guest' ? (s.levels.length === 3 ? `${t.fromGuest} · ${t[x.level]}` : t.fromGuest) : t[x.level]);
  const gone = s.couple!.requests.map((r) => ({ ...r, f: s.files.find((x) => x.id === r.fileId) }));
  return <><Top title={view === 'gallery' ? undefined : t[view]} /><main className="pad grow withnav">{view === 'gallery' && <Suite s={s} />}
    {s.stopped && view !== 'privacy' && <p className="warn">{t.paused}</p>}
    {view !== 'privacy' && s.files.length === 0 && <p className="soft empty">{t.nothing}</p>}
    {view === 'gallery' && gone.map((r) => r.f && <div className="report" key={r.id}><div className="reprow"><Tile f={{ ...r.f, hidden: false }} slug={s.slug} tag="" tone="" onClick={() => show(r.fileId)} /><div className="stack"><b>{t.reqTitle}</b><p className="wrap">{r.who}</p></div></div>
      <div className="links"><button className="second small" onClick={() => act({ type: 'reportDone', id: r.id })}>{t.keepHidden}</button><button className="second small" onClick={() => act({ type: 'reportDone', id: r.id, show: true })}>{t.showAgain}</button></div></div>)}
    {view === 'gallery' && s.files.length > 0 && <><p className="soft">{t.tapPhoto}</p><div className="grid">{s.files.map((x) => <Tile key={x.id} f={x} slug={s.slug} onClick={() => show(x.id)} tag={tag(x)} tone={x.hidden ? 'bad' : x.owner === 'studio' && x.open ? 'good' : 'soft'} />)}</div></>}
    {view === 'download' && s.files.length > 0 && <><p className="soft">{t.filesNote}</p><ul className="dl">{s.files.map((x) => <li key={x.id} className="card"><div className="row"><b className="cut">{x.name}</b><span className={`chip ${x.canSave ? 'good' : 'bad'}`}>{x.canSave ? t.ready : t.stoppedChip}</span></div>
      <div className="row mid"><span className="mono">{x.kind === 'video' ? `${t.video} · ` : ''}{Math.max(0.1, x.size / 1048576).toFixed(1)} MB</span>{x.canSave && <a className="main small" href={src(s.slug, x.id, 'save')} download><Icon n="save" />{t.download}</a>}</div></li>)}</ul></>}
    {view === 'privacy' && <div className="stack"><Choice key={`${s.couple!.photos}${s.couple!.videos}${s.couple!.guests}${s.couple!.socialAllowed}`} s={s} set={set} first={false} /><label className="tick topline"><input type="checkbox" checked={s.couple!.promo} onChange={(e) => act({ type: 'promo', on: e.target.checked })} /><span>{t.promo}</span></label></div>}
  </main>
  <nav className="nav" aria-label={t.gallery}>{(['gallery', 'download', 'privacy'] as const).map((k) => <button key={k} aria-current={view === k ? 'page' : undefined} onClick={() => { setView(k); scrollTo(0, 0); }}><Icon n={k === 'gallery' ? 'photo' : k === 'download' ? 'save' : 'shield'} />{t[k]}</button>)}</nav>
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
