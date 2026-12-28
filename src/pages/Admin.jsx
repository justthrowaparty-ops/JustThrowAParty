import React, { useCallback, useEffect, useState } from 'react';
import { sb, hasDb } from '../lib/supabase';
import { WORLDS } from '../lib/themes';
import { BY_WORLD, toRow } from '../lib/data';
import bundledWorlds from '../lib/bundledWorlds';
import AdminContent from './AdminContent';

const box = { maxWidth: 980, margin: '0 auto', padding: 20 };
const AppBar = ({ right }) => <div className="hdr" style={{ height: 72 }}><a className="logo" href="#/" style={{ fontSize: 30 }}><small>just throw a</small>party</a><div style={{ display: 'flex', gap: 14, alignItems: 'center', color: '#FBF3E4', fontWeight: 600 }}><a href="#/" style={{ color: '#FBF3E4' }}>Back to the site</a>{right}</div></div>;
const Page = ({ right, children }) => <div style={{ minHeight: '100vh', background: '#FBF3E4' }}><AppBar right={right} /><div style={box}>{children}</div></div>;
const Bar = ({ n, max }) => <span style={{ display: 'inline-block', height: 10, width: Math.max(2, (n / (max || 1)) * 220), background: '#6F9B2B', borderRadius: 5, marginRight: 8 }} />;

function Login() {
  const [email, setEmail] = useState(''); const [sent, setSent] = useState(false); const [err, setErr] = useState('');
  const go = async () => { const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname + '#/admin' } }); error ? setErr(error.message) : setSent(true); };
  return (<Page><h1 className="t">Admin</h1>{sent ? <p>Check your email for the sign-in link.</p> : <><input className="in" type="email" placeholder="Admin email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ maxWidth: 360 }} /><p><button className="btn" onClick={go} disabled={!email}>Send me a link</button></p></>}{err && <p className="warn">{err}</p>}</Page>);
}

const STEP_LABELS = [['/', 'Opened the home page'], ['/HomeStart', 'Step 1: date, place and guests'], ['/HomeFood', 'Step 2: food and budget'], ['/HomeStep3', 'Step 3: invitation'], ['/HomeStep4', 'Step 4: menu'], ['/HomeLoading', 'Loading screen'], ['/HomeStep6', 'Reached the finished plan']];
function Stats() {
  const [rows, setRows] = useState(null); const [days, setDays] = useState(7);
  useEffect(() => { setRows(null); sb.from('events').select('created_at,session_id,name,path,label,world').gte('created_at', new Date(Date.now() - days * 864e5).toISOString()).order('created_at', { ascending: false }).limit(50000).then(({ data }) => setRows(data || [])); }, [days]);
  if (!rows) return <p>Loading…</p>;
  const norm = (p) => (p || '/').replace(/M$/, '').replace(/^\/(Piece-2qpu)?$/, '/');
  const sessions = new Set(rows.map((r) => r.session_id));
  const reached = (p) => new Set(rows.filter((r) => r.name === 'page_view' && norm(r.path) === p).map((r) => r.session_id)).size;
  const steps = STEP_LABELS.map(([p, l]) => [l, reached(p)]);
  const wa = new Set(rows.filter((r) => /whatsapp/i.test(r.label || '')).map((r) => r.session_id)).size;
  const top = steps[0][1] || sessions.size || 1;
  const count = (arr, f) => { const m = {}; arr.forEach((r) => { const k = f(r); if (k) m[k] = (m[k] || 0) + 1; }); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
  const clicks = count(rows.filter((r) => r.name === 'click'), (r) => r.label);
  const worlds = count(rows.filter((r) => r.name === 'page_view' && norm(r.path) === '/HomeStep6' && r.world), (r) => r.world);
  const Big = ({ n, l }) => <div style={{ flex: 1, minWidth: 150, background: '#FFFBF1', border: '1.5px solid #2A1F1A', borderRadius: 14, padding: '14px 16px' }}><div style={{ fontSize: 34, fontFamily: 'Gloock, serif', lineHeight: 1 }}>{n}</div><div style={{ fontSize: 14, marginTop: 4, opacity: .8 }}>{l}</div></div>;
  const List = ({ data, max = 15 }) => <table style={{ width: '100%', borderCollapse: 'collapse' }}><tbody>{data.slice(0, max).map(([k, n]) => <tr key={k}><td style={{ padding: '5px 0' }}>{k}</td><td style={{ whiteSpace: 'nowrap', textAlign: 'right' }}><Bar n={n} max={data[0][1]} />{n}</td></tr>)}</tbody></table>;
  return (<>
    <div className="row" style={{ marginBottom: 14 }}>{[1, 7, 30].map((d) => <button key={d} className={'chip' + (days === d ? ' on' : '')} onClick={() => setDays(d)}>{d === 1 ? 'Last 24 hours' : 'Last ' + d + ' days'}</button>)}</div>
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
      <Big n={sessions.size} l="visitors" /><Big n={reached('/HomeStep6')} l="finished a plan" /><Big n={wa} l="pressed a WhatsApp button" /><Big n={rows.filter((r) => r.name === 'page_view').length} l="page views" />
    </div>
    <div className="card"><h3>Where people drop off</h3><p className="sub" style={{ fontSize: 14 }}>How many visitors got as far as each page. A big drop between two rows shows where people give up.</p>
      {steps.map(([l, n]) => <div key={l} style={{ padding: '4px 0' }}><Bar n={n} max={top} />{l} · <b>{n}</b> <span style={{ opacity: .6 }}>({Math.round((n / top) * 100)}%)</span></div>)}</div>
    <div className="card"><h3>Worlds people ended up with</h3>{worlds.length ? <List data={worlds} /> : <p>Nothing yet.</p>}</div>
    <div className="card"><h3>What people click most</h3>{clicks.length ? <List data={clicks} max={25} /> : <p>No clicks yet.</p>}</div>
  </>);
}

const rgbOf = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255].join(','); };
function Worlds({ onChange }) {
  const [f, setF] = useState({ name: '', night: '', acc: '#B3202A', pat: 'p', cap: '', cheer: '', table: '', lead: '' }); const [msg, setMsg] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const add = async () => {
    const id = f.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const { error } = await sb.from('worlds').insert({ id, ...f, rgb: rgbOf(f.acc), sort: 100 + WORLDS.length });
    setMsg(error ? error.message : `Added “${f.name}”. Add dishes for it next.`); if (!error) onChange();
  };
  const seed = async () => {
    setMsg('Uploading…');
    const w = await sb.from('worlds').upsert(bundledWorlds.map((x, i) => ({ id: x.id, name: x.name, night: x.night, acc: x.acc, rgb: x.rgb, pat: x.pat, cap: x.cap, cheer: x.cheer, table: x.table, lead: x.lead, sort: i + 1 })));
    if (w.error) return setMsg(w.error.message);
    const all = Object.values(BY_WORLD).flat().map(toRow);
    const d = await sb.from('dishes').upsert(all);
    setMsg(d.error ? d.error.message : `Uploaded ${bundledWorlds.length} worlds and ${all.length} dishes.`); onChange();
  };
  return (<>
    <div className="card"><h3>Your worlds</h3>{WORLDS.map((w) => <div key={w.id} className="dish"><span><span style={{ display: 'inline-block', width: 14, height: 14, borderRadius: 7, background: w.acc, marginRight: 8 }} />{w.name}</span><span>{(BY_WORLD[w.id] || []).length} dishes</span></div>)}
      <p><button className="btn ghost" onClick={seed}>Upload the built-in worlds and dishes to the database</button></p></div>
    <div className="card"><h3>Add a world</h3>
      {[['name', 'Name (e.g. Mexican Fiesta)'], ['night', 'Short name (e.g. Fiesta night)'], ['cap', 'One-line caption'], ['cheer', 'Cheer (e.g. salud)'], ['table', 'Menu question (e.g. What goes on the taco table?)'], ['lead', 'Menu subtitle']].map(([k, l]) => <div key={k}><label className="lbl" htmlFor={'w' + k}>{l}</label><input id={'w' + k} className="in" value={f[k]} onChange={set(k)} /></div>)}
      <label className="lbl" htmlFor="wacc">Colour</label><input id="wacc" type="color" value={f.acc} onChange={set('acc')} />
      <label className="lbl" htmlFor="wpat">Background pattern</label><select id="wpat" className="in" value={f.pat} onChange={set('pat')}><option value="p">Dots</option><option value="g">Checks</option><option value="s">Stripes</option></select>
      <p><button className="btn" onClick={add} disabled={!f.name || !f.night}>Add world</button></p></div>
    {msg && <p>{msg}</p>}
  </>);
}

function Dishes({ onChange }) {
  const [txt, setTxt] = useState(''); const [msg, setMsg] = useState('');
  const go = async () => {
    try {
      const j = JSON.parse(txt); const list = Array.isArray(j) ? j : j.dishes;
      const { error } = await sb.from('dishes').upsert(list.map(toRow));
      setMsg(error ? error.message : `Saved ${list.length} dishes.`); if (!error) onChange();
    } catch (e) { setMsg('That is not valid JSON: ' + e.message); }
  };
  return (<div className="card"><h3>Add dishes</h3><p className="sub" style={{ fontSize: 14 }}>Paste a JSON file in the dish format (see docs/dish-schema.md). Existing ids are updated, new ones added. Ask Claude to write the file for a new world, then paste it here.</p>
    <textarea className="in" rows={12} value={txt} onChange={(e) => setTxt(e.target.value)} placeholder='{ "dishes": [ { "id": "mexican-001", "world": "mexican", ... } ] }' /><p><button className="btn" onClick={go} disabled={!txt}>Save dishes</button></p>{msg && <p>{msg}</p>}</div>);
}

export default function Admin() {
  const [session, setSession] = useState(undefined); const [ok, setOk] = useState(null); const [tab, setTab] = useState('content'); const [, bump] = useState(0);
  useEffect(() => { if (!sb) return; sb.auth.getSession().then(({ data }) => setSession(data.session)); const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s)); return () => data.subscription.unsubscribe(); }, []);
  useEffect(() => { if (session) sb.rpc('is_admin').then(({ data }) => setOk(!!data)); }, [session]);
  const refresh = useCallback(async () => { const { loadRemote } = await import('../lib/data'); const { setWorlds } = await import('../lib/themes'); await loadRemote(sb, setWorlds); bump((x) => x + 1); }, []);
  if (!hasDb) return <Page><h1 className="t">Admin (offline preview)</h1><p className="sub">The database is not connected, so edits stay in this browser only.</p><AdminContent /></Page>;
  if (session === undefined) return <Page>Loading…</Page>;
  if (!session) return <Login />;
  if (ok === null) return <Page>Checking…</Page>;
  const out = <button className="link" style={{ color: '#FBF3E4' }} onClick={() => sb.auth.signOut()}>Sign out</button>;
  if (!ok) return <Page right={out}><h1 className="t">No access</h1><p>{session.user.email} is not an admin.</p></Page>;
  const TABS = [['content', 'Content', 'The table behind the site: worlds, dishes, pictures and files'], ['stats', 'Statistics', 'How people use the site'], ['worlds', 'Worlds', 'The party worlds and their colours'], ['dishes', 'Dishes', 'Add or update dishes for a world']];
  return (<Page right={<><span style={{ fontWeight: 400 }}>{session.user.email}</span>{out}</>}>
    <h1 className="t">Admin</h1>
    <p className="sub" style={{ margin: '0 0 6px' }}>{TABS.find((t) => t[0] === tab)[2]}.</p>
    <div className="tabs">{TABS.map(([k, l]) => <button key={k} className={'chip' + (tab === k ? ' on' : '')} onClick={() => setTab(k)}>{l}</button>)}</div>
    {tab === 'content' && <AdminContent />}{tab === 'stats' && <Stats />}{tab === 'worlds' && <Worlds onChange={refresh} />}{tab === 'dishes' && <Dishes onChange={refresh} />}</Page>);
}
