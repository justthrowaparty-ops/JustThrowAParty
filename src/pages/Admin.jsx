import React, { useCallback, useEffect, useState } from 'react';
import { sb, hasDb } from '../lib/supabase';
import { WORLDS } from '../lib/themes';
import { BY_WORLD, toRow } from '../lib/data';
import bundledWorlds from '../lib/bundledWorlds';

const box = { maxWidth: 980, margin: '0 auto', padding: 20 };
const Bar = ({ n, max }) => <span style={{ display: 'inline-block', height: 10, width: Math.max(2, (n / (max || 1)) * 220), background: '#6F9B2B', borderRadius: 5, marginRight: 8 }} />;

function Login() {
  const [email, setEmail] = useState(''); const [sent, setSent] = useState(false); const [err, setErr] = useState('');
  const go = async () => { const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname + '#/admin' } }); error ? setErr(error.message) : setSent(true); };
  return (<div style={box}><h1 className="t">Admin</h1>{sent ? <p>Check your email for the sign-in link.</p> : <><input className="in" type="email" placeholder="Admin email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ maxWidth: 360 }} /><p><button className="btn" onClick={go} disabled={!email}>Send me a link</button></p></>}{err && <p className="warn">{err}</p>}</div>);
}

function Stats() {
  const [rows, setRows] = useState(null); const [days, setDays] = useState(7);
  useEffect(() => { setRows(null); sb.from('events').select('created_at,session_id,name,path,label,world').gte('created_at', new Date(Date.now() - days * 864e5).toISOString()).order('created_at', { ascending: false }).limit(50000).then(({ data }) => setRows(data || [])); }, [days]);
  if (!rows) return <p>Loading…</p>;
  const sessions = new Set(rows.map((r) => r.session_id));
  const count = (arr, f) => { const m = {}; arr.forEach((r) => { const k = f(r); if (k) m[k] = (m[k] || 0) + 1; }); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
  const clicks = count(rows.filter((r) => r.name === 'click'), (r) => r.label);
  const worlds = count(rows.filter((r) => r.name === 'world_picked'), (r) => r.label);
  const steps = ['/', '/plan/1', '/plan/2', '/plan/3', '/plan/4', '/loading', '/summary', '/invite'].map((p) => [p, new Set(rows.filter((r) => r.name === 'page_view' && r.path === p).map((r) => r.session_id)).size]);
  const wa = new Set(rows.filter((r) => r.label === 'whatsapp_share').map((r) => r.session_id)).size;
  const top = steps[0][1] || 1;
  const List = ({ data, max = 15 }) => <table style={{ width: '100%', borderCollapse: 'collapse' }}><tbody>{data.slice(0, max).map(([k, n]) => <tr key={k}><td style={{ padding: '4px 0' }}>{k}</td><td style={{ whiteSpace: 'nowrap' }}><Bar n={n} max={data[0][1]} />{n}</td></tr>)}</tbody></table>;
  return (<>
    <div className="row" style={{ marginBottom: 12 }}>{[1, 7, 30].map((d) => <button key={d} className={'chip' + (days === d ? ' on' : '')} onClick={() => setDays(d)}>{d === 1 ? '24 hours' : d + ' days'}</button>)}</div>
    <div className="card"><b>{sessions.size}</b> visitors · <b>{rows.filter((r) => r.name === 'page_view').length}</b> page views · <b>{rows.filter((r) => r.name === 'click').length}</b> clicks</div>
    <div className="card"><h3>Where people drop off</h3><p className="sub" style={{ fontSize: 13 }}>Visitors who reached each page.</p>
      {steps.map(([p, n]) => <div key={p} style={{ padding: '3px 0' }}><Bar n={n} max={top} />{p} · {n} <span style={{ opacity: .6 }}>({Math.round((n / top) * 100)}%)</span></div>)}
      <div style={{ padding: '3px 0' }}><Bar n={wa} max={top} />sent on WhatsApp · {wa} <span style={{ opacity: .6 }}>({Math.round((wa / top) * 100)}%)</span></div></div>
    <div className="card"><h3>What people click most</h3>{clicks.length ? <List data={clicks} max={25} /> : <p>No clicks yet.</p>}</div>
    <div className="card"><h3>Worlds picked</h3>{worlds.length ? <List data={worlds} /> : <p>None yet.</p>}</div>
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
  const [session, setSession] = useState(undefined); const [ok, setOk] = useState(null); const [tab, setTab] = useState('stats'); const [, bump] = useState(0);
  useEffect(() => { if (!sb) return; sb.auth.getSession().then(({ data }) => setSession(data.session)); const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s)); return () => data.subscription.unsubscribe(); }, []);
  useEffect(() => { if (session) sb.rpc('is_admin').then(({ data }) => setOk(!!data)); }, [session]);
  const refresh = useCallback(async () => { const { loadRemote } = await import('../lib/data'); const { setWorlds } = await import('../lib/themes'); await loadRemote(sb, setWorlds); bump((x) => x + 1); }, []);
  if (!hasDb) return <div style={box}><h1 className="t">Admin</h1><p>The database is not connected yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (see README).</p></div>;
  if (session === undefined) return <div style={box}>Loading…</div>;
  if (!session) return <Login />;
  if (ok === null) return <div style={box}>Checking…</div>;
  if (!ok) return <div style={box}><h1 className="t">No access</h1><p>{session.user.email} is not an admin.</p><button className="btn ghost" onClick={() => sb.auth.signOut()}>Sign out</button></div>;
  return (<div style={box}><div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}><h1 className="t">Admin</h1><button className="link" onClick={() => sb.auth.signOut()}>Sign out</button></div>
    <div className="tabs">{[['stats', 'Statistics'], ['worlds', 'Worlds'], ['dishes', 'Dishes']].map(([k, l]) => <button key={k} className={'chip' + (tab === k ? ' on' : '')} onClick={() => setTab(k)}>{l}</button>)}</div>
    {tab === 'stats' && <Stats />}{tab === 'worlds' && <Worlds onChange={refresh} />}{tab === 'dishes' && <Dishes onChange={refresh} />}</div>);
}
