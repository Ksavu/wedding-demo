'use client';
import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import type { AppState } from '@/lib/server';
import { ACCEPT, api, codeOf, Copy, DemoBar, errText, Icon, Jobs, Logo, Message, Sheet, useLive, useText, useUploads } from './ui';
import { locales } from '@/lib/text';
import { Media, ReportHelp, Tile } from './Gallery';

type List = { weddings: { slug: string; over: boolean }[]; canCreate: boolean };

export function Team() {
  const { t } = useText();
  const { data, error, refresh } = useLive(() => api<List>('team', { type: 'list' }), 3600);
  if (error === 'sign_in') return <Login onIn={refresh} />;
  if (error) return <Message title={errText(t, error)} text=""><button className="main" onClick={refresh}>{t.signIn}</button></Message>;
  if (!data) return <p className="message soft">{t.loading}</p>;
  const w = data.weddings[0];
  if (w?.over || (!w && !data.canCreate)) return <Message title={t.overTitle} text={t.overText} />;
  return w ? <Dashboard slug={w.slug} onOut={refresh} /> : <NewWedding onMade={refresh} />;
}

function Login({ onIn }: { onIn: () => void }) {
  const { t } = useText();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  return <><DemoBar /><form className="form card" onSubmit={async (e) => { e.preventDefault(); try { await api('team', { type: 'login', password }); onIn(); } catch (x) { setError(codeOf(x)); } }}>
    <Logo width={200} /><h1>{t.teamLogin}</h1><label>{t.password}<input className="field" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
    <p className="bad line" role="alert">{error && errText(t, error)}</p><button className="main">{t.signIn}</button></form></>;
}

function NewWedding({ onMade }: { onMade: () => void }) {
  const { t } = useText();
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [error, setError] = useState('');
  return <><DemoBar /><form className="form card" noValidate onSubmit={async (e) => { e.preventDefault(); try { await api('team', { type: 'create', name, date }); onMade(); } catch (x) { setError(codeOf(x)); } }}>
    <Logo width={200} /><h1>{t.newWedding}</h1><label>{t.names}<input className="field" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ana & Luka" /></label>
    <label>{t.date}<input className="field" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
    <p className="bad line" role="alert">{error && errText(t, error)}</p><button className="main">{t.create}</button></form></>;
}

function Meter({ label, value, max, text }: { label: string; value: number; max: number; text: string }) {
  return <div><div className="row"><span>{label}</span><span className="soft">{text}</span></div><div className="bar"><i style={{ width: `${Math.min(100, (value / max) * 100)}%` }} /></div></div>;
}

function Dashboard({ slug, onOut }: { slug: string; onOut: () => void }) {
  const { t, lang } = useText();
  const { data: s, setData, error: gone, refresh } = useLive(() => api<AppState>('state', { slug, team: true }), 10);
  const up = useUploads({ slug, team: true }, refresh);
  const pick = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [qr, setQr] = useState('');
  const [ask, setAsk] = useState<{ id: string; who: string } | null>(null);
  const [cur, setCur] = useState<string | null>(null);
  const [del, setDel] = useState(false);
  const [error, setError] = useState('');
  const link = `${location.origin}/w/${slug}`;
  useEffect(() => { QRCode.toDataURL(link, { width: 720, margin: 2, color: { dark: '#23211D' } }).then(setQr); }, [link]);
  useEffect(() => { if (gone === 'sign_in' || gone === 'demo_over') onOut(); }, [gone, onOut]);
  if (!s?.team) return <p className="message soft">{gone ? errText(t, gone) : t.loading}</p>;
  const m = s.team;
  const act = async (body: object) => { try { setData(await api<AppState>('act', { slug, team: true, ...body })); setError(''); } catch (e) { setError(codeOf(e)); } };
  const f = s.files.find((x) => x.id === cur);
  const gb = (n: number) => (n / 1073741824).toFixed(n > 0 && n < 107374182 ? 2 : 1);
  const word = (p: string | null) => (p === 'us' && s.levels.length === 3 ? t.us : p === 'open' && m.socialAllowed ? t.open : t.private);

  return <div className="team"><DemoBar days={s.daysLeft} />
    <header><Logo width={150} /><h1>{t.admin}</h1><button className="second small" onClick={async () => { await api('team', { type: 'logout' }); onOut(); }}>{t.signOut}</button></header>
    <main>
      <div className="top card"><div className="who">{qr && <img src={qr} alt="QR" width={148} height={148} />}
        <div><span className={`chip ${s.stopped ? 'bad' : 'good'}`}>{s.stopped ? t.stoppedChip : t.active}</span><h2 className="names">{s.name}</h2><p className="soft">{new Date(`${s.date}T12:00:00`).toLocaleDateString(locales[lang], { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          <p className="pin">PIN <b>{m.pin}</b></p><p className="soft">{t.code}: <b>{m.coupleCode}</b></p></div></div>
        <button className={`stop ${s.stopped ? 'on' : ''}`} onClick={() => act({ type: 'stop', on: !s.stopped })}>{s.stopped ? t.allow : t.stop}</button></div>
      <div className="stats"><div><Icon n="photo" /><b>{s.files.length}</b><span>{t.files}</span></div><div><Icon n="disk" /><b>{gb(m.used)} GB</b><span>{t.used}</span></div><div><Icon n="people" /><b>{m.guests.length} / {m.maxGuests}</b><span>{t.guests}</span></div></div>
      <div className="links"><Copy text={link} label={t.guestLink} /><Copy text={`${link}?couple=1`} label={t.coupleLink} />{qr && <a className="second small" href={qr} download={`QR ${s.name.replace(/[^\p{L}\p{N} ]/gu, '')}.png`}>{t.qrSave}</a>}</div>
      {s.stopped && <p className="warn" role="status">{t.stoppedNow}</p>}
      {error && <p className="warn" role="alert">{errText(t, error)}</p>}
      <div className="cols">
        <section><h2>{t.upload}</h2>
          <input ref={pick} type="file" multiple accept={ACCEPT} hidden onChange={(e) => { if (e.target.files) up.add(e.target.files); e.target.value = ''; }} />
          <button className={`drop ${over ? 'over' : ''}`} onClick={() => pick.current?.click()} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); up.add(e.dataTransfer.files); }}>
            <svg width="40" height="40" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden><path d="M20 28V7M11 15l9-9 9 9M6 26v8h28v-8" /></svg><b>{t.drop}</b><span className="soft">{t.dropNote}</span></button>
          <Jobs jobs={up.jobs} />
          <div className="ticks"><label className="tick"><input type="checkbox" checked={m.socialAllowed} onChange={(e) => act({ type: 'social', on: e.target.checked })} /><span>{t.social}</span></label>
            <label className="tick"><input type="checkbox" checked={m.hidden} onChange={(e) => act({ type: 'hideGallery', on: e.target.checked })} /><span>{t.hideAll}</span></label></div>
          <p><b>{t.couplePrivacy}:</b> {m.photos ? `${t.photos}: ${word(m.photos)}. ${t.video}: ${word(m.videos)}. ${s.levels.length === 3 ? `${t.guestPhotos}: ${t[(m.guestPhotos ?? 'private') as 'us' | 'private' | 'open']}. ` : ''}${m.promo ? t.promoYes : t.promoNo}` : s.levels.length === 3 ? t.notYetUs : t.notYet}</p>
        </section>
        <section><h2>{t.protection}</h2>
          {m.reports.map((r) => { const rf = s.files.find((x) => x.id === r.fileId); return <div className="report" key={r.id}><h3>{r.kind === 'remove' ? t.reqTitle : t.reported}</h3>
            <div className="reprow">{rf && <Tile f={{ ...rf, hidden: false }} slug={slug} team tag={rf.name} tone="soft cut" onClick={() => setCur(rf.id)} />}<div className="stack"><p>{t.reportHidden}</p>
              {r.kind === 'remove' ? <p className="wrap"><b>{r.who}</b></p> : r.seen.length === 0 ? <p className="soft">{t.nobodyOpened}</p> : <><p>{t.openedBy}</p><ul className="plain">{r.seen.map((x) => <li key={x.id}><b>{x.who}</b> <span className="soft">({x.saved ? t.savedIt : t.openedIt})</span></li>)}</ul><p>{t.clue}</p></>}</div></div>
            {r.kind === 'remove' ? <div className="links"><button className="second small" onClick={() => act({ type: 'reportDone', id: r.id })}>{t.keepHidden}</button><button className="second small" onClick={() => act({ type: 'reportDone', id: r.id, show: true })}>{t.showAgain}</button></div>
              : <>{rf && <ReportHelp f={rf} link={r.link} names={s.name} studio={rf.owner === 'studio'} />}<div className="links"><a className="second small" href={r.link} target="_blank" rel="noopener noreferrer">{t.seePost}</a><button className="second small" onClick={() => act({ type: 'reportDone', id: r.id })}>{t.markDone}</button></div></>}</div>; })}
          {m.guests.length === 0 ? <p className="soft">{t.nobody}</p> : <ul className="list">{m.guests.map((g) => <li key={g.id}><div className="cut"><b>{g.email}</b><br /><span className={g.frozen ? 'bad' : 'soft'}>{g.frozen ? t.frozen : t.guestInfo(g.saved, g.added)}</span></div>
            <button className="second small" aria-label={`${g.frozen ? t.unfreeze : t.freeze} ${g.email}`} onClick={() => (g.frozen ? act({ type: 'freeze', id: g.id, on: false }) : setAsk({ id: g.id, who: g.email }))}>{g.frozen ? t.unfreeze : t.freeze}</button></li>)}</ul>}
        </section>
      </div>
      <section><h2>{t.files} ({s.files.length})</h2>{s.files.length === 0 && <p className="soft">{t.nothing}</p>}
        <div className="grid wide">{s.files.map((x) => <Tile key={x.id} f={x} slug={slug} team onClick={() => { setCur(x.id); setDel(false); }} tag={x.hidden ? t.hiddenTag : x.owner === 'guest' ? (s.levels.length === 3 ? `${t.fromGuest} · ${t[x.level]}` : t.fromGuest) : t[x.level]} tone={x.hidden ? 'bad' : x.owner === 'studio' && x.open ? 'good' : 'soft'} />)}</div></section>
      <div className="cols foot"><section><h2>{t.limits}</h2><Meter label={t.used} value={m.used} max={m.maxTotal} text={`${gb(m.used)} / ${gb(m.maxTotal)} GB`} /><Meter label={t.guestsUsed} value={m.guests.length} max={m.maxGuests} text={`${m.guests.length} / ${m.maxGuests}`} /></section>
        <section><h2>{t.full}</h2><ul className="locked">{t.fullList.map((x) => <li key={x}><svg width="18" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><rect x="2" y="9" width="14" height="10" rx="2" /><path d="M5 9V6a4 4 0 0 1 8 0v3" /></svg>{x}</li>)}</ul></section></div>
    </main>
    {ask && <Sheet onClose={() => setAsk(null)} label={t.freeze}><h2 className="wrap">{t.freezeAsk(ask.who)}</h2><p className="soft">{t.freezeNote}</p><button className="main red" onClick={() => { act({ type: 'freeze', id: ask.id, on: true }); setAsk(null); }}>{t.yesFreeze}</button><button className="second" onClick={() => setAsk(null)}>{t.cancel}</button></Sheet>}
    {f && <Sheet onClose={() => setCur(null)} label={f.name}><Media f={f} slug={slug} team /><h2 className="cut">{f.name}</h2>
      {del ? <><p>{t.deleteAsk}</p><button className="main red" onClick={() => { act({ type: 'delete', id: f.id }); setCur(null); }}>{t.yesDelete}</button><button className="second" onClick={() => setDel(false)}>{t.cancel}</button></>
        : <><button className="second" onClick={() => act({ type: 'hide', id: f.id, on: !f.hidden })}>{f.hidden ? t.show : t.hide}</button><button className="second bad" onClick={() => setDel(true)}>{t.delete}</button><button className="main" onClick={() => setCur(null)}>{t.close}</button></>}</Sheet>}
  </div>;
}
