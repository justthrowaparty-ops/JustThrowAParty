import React, { useEffect, useRef, useState } from 'react';
import { rows, save, saveNewRow, removeRow, upload, onContent, partShown, isOff, CORE, tagSentence, tablePhoto, dishLive } from '../lib/content';
import { ingToText } from '../lib/dishes';

const CATS = [['starter', 'Starter'], ['main', 'Main'], ['dessert', 'Dessert'], ['drink', 'Drink'], ['snack', 'Snack']];
const ALLERGENS = ['gluten', 'dairy', 'eggs', 'fish', 'nuts', 'sesame', 'soy', 'sulfites'];
const useTick = () => { const [, b] = useState(0); useEffect(() => onContent(() => b((x) => x + 1)), []); };
const small = { fontSize: 13, opacity: .75, lineHeight: 1.4 };

function Save({ s }) { return <span role="status" style={{ fontSize: 12, marginLeft: 6, color: s === 'saving' || s === 'saved' || s === 'uploading' ? '#4C7A12' : '#B3202A' }}>{s === 'saving' ? 'saving…' : s === 'uploading' ? 'uploading…' : s === 'saved' ? 'saved, on the site' : s ? 'Not saved: ' + s : ''}</span>; }

// One field. It saves by itself a moment after you stop typing, and when you leave the field.
function Cell({ entity = 'world', id, k, label, type = 'text', value, folder, hint, rowsN }) {
  const str = type === 'lines' ? (Array.isArray(value) ? value.join('\n') : value || '') : value ?? '';
  const [v, setV] = useState(str); const [st, setSt] = useState(''); const file = useRef(); const timer = useRef(); const mine = useRef(str); const busy = useRef(false);
  useEffect(() => { if (!busy.current) { setV(str); mine.current = str; } }, [str]);
  const commit = async (nv) => {
    clearTimeout(timer.current); busy.current = false;
    if (nv === mine.current) return;
    mine.current = nv; setSt('saving');
    const e = await save(entity, id, k, type === 'lines' ? nv.split('\n').map((x) => x.trim()).filter(Boolean) : nv);
    setSt(e || 'saved'); if (e) mine.current = str; else setTimeout(() => setSt((x) => (x === 'saved' ? '' : x)), 2500);
  };
  const latest = useRef(); latest.current = () => { if (busy.current) commit(v); };
  useEffect(() => () => latest.current(), []); // leaving the page with a half-second-old edit still saves it
  const typeIn = (nv) => { setV(nv); busy.current = true; clearTimeout(timer.current); timer.current = setTimeout(() => commit(nv), 700); };
  const fid = `${entity}-${id}-${k}`;
  if (type === 'color') return <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, margin: '4px 14px 4px 0' }}><input id={fid} type="color" value={/^#/.test(v) ? v : '#000000'} onChange={(e) => typeIn(e.target.value)} onBlur={() => commit(v)} style={{ width: 38, height: 30, padding: 0, border: '1.5px solid #2A1F1A', borderRadius: 6 }} /><span style={{ fontSize: 13 }}>{label}<br /><code>{v}</code></span><Save s={st} /></label>;
  if (type === 'bool') return <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, margin: '6px 0', fontWeight: 600, cursor: 'pointer' }}><input id={fid} type="checkbox" checked={value === true} onChange={async (e) => { setSt('saving'); const er = await save(entity, id, k, e.target.checked); setSt(er || 'saved'); if (!er) setTimeout(() => setSt(''), 2500); }} style={{ width: 18, height: 18 }} />{label}<Save s={st} /></label>;
  if (type === 'image' || type === 'pdf') {
    const pick = async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; setSt('uploading'); const r = await upload(f, folder); if (r.error) return setSt(r.error); setV(r.url); commit(r.url); };
    return (<div style={{ display: 'inline-block', verticalAlign: 'top', width: 168, margin: '6px 12px 6px 0' }}>
      <div className="lbl" style={{ margin: 0 }}>{label}<Save s={st} /></div>
      <button type="button" onClick={() => file.current.click()} style={{ width: '100%', height: 130, border: '1.5px dashed #2A1F1A', borderRadius: 10, background: '#FFFBF1', display: 'grid', placeItems: 'center', cursor: 'pointer', overflow: 'hidden', fontSize: 13, padding: 0, font: 'inherit', color: 'inherit' }}>
        {v ? (type === 'image' ? <img src={v} alt={label} style={{ maxWidth: '100%', maxHeight: 128, objectFit: 'contain' }} /> : <span>PDF · tap to replace</span>) : <span style={{ opacity: .65 }}>+ Add {type === 'image' ? 'a picture' : 'a PDF'}</span>}
      </button>
      <input id={fid} ref={file} type="file" accept={type === 'image' ? 'image/*' : 'application/pdf'} onChange={pick} style={{ display: 'none' }} />
      <input className="in" aria-label={label + ' link'} placeholder="or paste a link" value={v} onChange={(e) => typeIn(e.target.value)} onBlur={() => commit(v)} style={{ fontSize: 12, padding: '4px 6px', marginTop: 4 }} />
      {v && <button className="link" style={{ fontSize: 12 }} onClick={() => { setV(''); commit(''); }}>Remove</button>}
    </div>);
  }
  const common = { id: fid, className: 'in', dir: 'auto', value: v, onChange: (e) => typeIn(e.target.value), onBlur: () => commit(v) };
  return (<div style={{ margin: '6px 0' }}><label className="lbl" htmlFor={fid} style={{ margin: 0 }}>{label}<Save s={st} /></label>{hint && <div style={small}>{hint}</div>}
    {type === 'long' || type === 'lines' ? <textarea rows={rowsN || 3} {...common} /> : <div style={{ display: 'flex', gap: 6 }}><input {...common} type={type === 'num' ? 'number' : 'text'} />{type === 'link' && v && <a href={v} target="_blank" rel="noreferrer" style={{ alignSelf: 'center' }}>Open</a>}</div>}</div>);
}
function Choice({ entity = 'world', id, k, label, value, options }) {
  const [st, setSt] = useState('');
  return <label style={{ display: 'block', fontSize: 13, margin: '4px 0' }}>{label}<Save s={st} /><select className="in" value={value} onChange={async (e) => { setSt('saving'); setSt((await save(entity, id, k, e.target.value)) || 'saved'); }} style={{ fontSize: 13, padding: '4px 6px' }}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>;
}
// Two taps, so nothing disappears by accident
function Remove({ onYes, children = 'Remove', ask = 'Yes, remove' }) {
  const [sure, setSure] = useState(false);
  return sure ? <span style={{ whiteSpace: 'nowrap' }}><button className="link" style={{ color: '#B3202A', fontWeight: 700 }} onClick={() => { setSure(false); onYes(); }}>{ask}</button> <button className="link" onClick={() => setSure(false)}>Keep</button></span> : <button className="link" onClick={() => setSure(true)}>{children}</button>;
}

const openOnSite = (hash, world) => { if (world != null) { try { localStorage.setItem('jtap2', JSON.stringify({ world, t: Date.now() })); } catch (e) {} } window.open(location.pathname + '#/' + hash, '_blank'); };
const HOMES = ['Piece-2qpu', 'HomeGreek', 'HomeDisco', 'HomeCafe', 'HomeGarden', 'HomeWine', 'HomeCoquette'];
const INSPO = ['WorldItalian2', 'WorldGreek', 'WorldDisco', 'WorldCafe', 'WorldGarden', 'WorldWine', 'WorldCoquette'];
const Head = ({ children, see }) => <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}><h3 style={{ margin: '0 0 6px' }}>{children}</h3>{see && <button className="link" onClick={see}>See it on the site</button>}</div>;

// A part of the finished plan: a switch for this world, and a plain answer to "is it on the site?"
function Part({ w, id, name, children, onDelete, why }) {
  const off = isOff(w, id); const on = partShown(w, id); const [st, setSt] = useState('');
  return (<div className="card" data-part={id} style={{ opacity: off ? .72 : 1 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
      <h3 style={{ margin: 0 }}>{name}</h3>
      <span style={{ fontSize: 12, borderRadius: 8, padding: '2px 9px', background: on ? '#CFE5B8' : '#E4DCCB' }}>{on ? 'on the site' : off ? 'turned off for this world' : 'not on the site: ' + (why || 'nothing filled in yet')}</span><Save s={st} />
      <span style={{ flex: 1 }} />
      <button className="chip" aria-pressed={!off} onClick={async () => { setSt('saving'); setSt((await save('world', w.id, 'off_' + id, !off)) || ''); }}>{off ? 'Turn on for this world' : 'Turn off for this world'}</button>
      {onDelete}
    </div>
    {!off && children && <div style={{ marginTop: 8 }}>{children}</div>}
  </div>);
}

const DESIGNS = { italian: ['italian-plain'], greek: ['greek-plain'], disco: ['disco-plain'], cafe: ['cafe-plain'], garden: ['garden-plain'], wine: ['wine-plain'], coquette: ['coquette-plain'] };
const RULES = [['fixed', 'a fixed number'], ['guest', 'per guest'], ['half', 'one for 2 guests, at least'], ['cloth', 'tablecloth, by table size']];

function TableItems({ w, mode }) {
  const list = rows('titem').filter((x) => x.world === w.id && x.mode === mode);
  const add = () => saveNewRow('titem', { id: `${w.id}-${mode}-${Date.now().toString(36)}`, world: w.id, mode, name: 'New item', desc: '', rule: 'fixed', num: 1, link: '', sort: Math.max(0, ...list.map((x) => x.sort || 0)) + 1 });
  return (<details style={{ marginTop: 10 }}><summary style={{ cursor: 'pointer', fontWeight: 700 }}>What the table needs, {mode === 'meal' ? 'full meal' : 'snacks'} ({list.length})</summary>
    {list.map((x) => <div key={x.id} data-row={x.id} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))', gap: 8, alignItems: 'end', borderTop: '1px solid #2A1F1A22', padding: '4px 0' }}>
      <Cell entity="titem" id={x.id} k="name" label="Item" value={x.name} /><Cell entity="titem" id={x.id} k="desc" label="Description" value={x.desc} />
      <div style={{ display: 'flex', gap: 6, alignItems: 'end' }}><div style={{ width: 64 }}><Cell entity="titem" id={x.id} k="num" label="Number" type="num" value={x.num} /></div><div style={{ flex: 1 }}><Choice entity="titem" id={x.id} k="rule" label="Counted" value={x.rule} options={RULES} /></div></div>
      <Cell entity="titem" id={x.id} k="link" label="Link" type="link" value={x.link} /><div style={{ paddingBottom: 14 }}><Remove onYes={() => removeRow('titem', x.id)} /></div></div>)}
    <button className="chip" onClick={add} style={{ marginTop: 6 }}>+ Add an item</button></details>);
}

function AddCategory({ onAdded }) {
  const [name, setName] = useState(''); const [err, setErr] = useState('');
  const go = async () => { const n = name.trim(); if (!n) return; const list = rows('cat'); if (list.some((c) => c.name.toLowerCase() === n.toLowerCase())) return setErr('There is already a category with this name.'); const e = await saveNewRow('cat', { id: 'x' + Date.now().toString(36), name: n, sort: Math.max(0, ...list.map((c) => c.sort || 0)) + 1 }); setErr(e); if (!e) { setName(''); if (onAdded) onAdded(); } };
  return (<div className="card" style={{ borderStyle: 'dashed' }}><h3 style={{ margin: 0 }}>Add a category</h3><p style={{ ...small, margin: '4px 0 8px' }}>It becomes a card on the finished plan, in every world where you fill it in.</p>
    <div style={{ display: 'flex', gap: 8 }}><input className="in" aria-label="New category name" placeholder="For example: Party games" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && go()} style={{ maxWidth: 320 }} /><button className="btn" onClick={go} disabled={!name.trim()}>Add</button></div>{err && <p className="warn">{err}</p>}</div>);
}

function World({ w, i, toDishes }) {
  const c = (k, label, type, extra) => <Cell key={k + w.id} id={w.id} k={k} label={label} type={type} value={w[k]} folder={`worlds/${w.id}`} {...extra} />;
  const V = window.__jtapC.view(i); const cats = rows('cat');
  const mine = rows('dish').filter((d) => d.world === w.id); const liveN = mine.filter(dishLive);
  const count = (k) => liveN.filter((d) => d.cats.includes(k)).length;
  const core = Object.fromEntries(CORE);
  return (<>
    <div className="card"><Head see={() => openOnSite(HOMES[i])}>Home page</Head>
      {c('name', 'Name of the world')}{c('cardImg', 'World picture', 'image')}
      {c('tags', 'Tags, one per line', 'lines', { rowsN: 4 })}{c('cap', 'Short line on the picture')}</div>
    <div className="card"><Head see={() => openOnSite(INSPO[i])}>See the inspiration</Head>
      {c('desc', 'Text at the top', 'long')}
      <div className="lbl" style={{ margin: '8px 0 0' }}>Text under the tags</div><div data-derived="tags" style={{ ...small, opacity: 1, background: '#F1EAD9', borderRadius: 8, padding: '8px 10px' }}>{tagSentence(w) || 'No tags, so there is no text.'}</div><div style={small}>Written from the tags. Change the tags and it changes.</div>
      {c('pinterest', 'Pinterest board', 'link')}
      <div style={small}>{V.sections.length ? <>Sections from this board: {V.sections.map((x, k) => <span key={x.url}>{k ? ' · ' : ''}<a href={x.url} target="_blank" rel="noreferrer">{x.title}</a></span>)}. The same sections show in every world (All worlds tab).</> : 'No link, so no Pinterest sections and no board link on the page.'}</div></div>
    <div className="card"><Head see={() => openOnSite('HomeStart', i)}>Making a party</Head>
      {c('colorMain', 'Main colour', 'color')}{c('flag1', 'Bunting, light', 'color')}{c('flag2', 'Bunting, main', 'color')}{c('flag3', 'Bunting, contrast', 'color')}
      <div style={{ height: 84, overflow: 'hidden', position: 'relative', background: '#FBF3E4' }}><img src={V.bunt} alt="Bunting in these colours" style={{ position: 'absolute', width: 600, right: 'auto', left: -340 }} /></div>
      {c('fullMeal', 'A full meal is possible in this world', 'bool')}<div style={small}>When this is off, the party is snacks and drinks only.</div>
      <details style={{ marginTop: 8 }}><summary style={{ cursor: 'pointer', fontWeight: 700 }}>Words used along the way</summary>
        {c('party', 'Name of the party on the invitation')}{c('partyHe', 'Name of the party, Hebrew')}{c('cheer', 'Cheer above "Your party is ready"')}{c('menuTitle', 'Title of the menu step')}</details></div>
    <div className="card"><Head>Dishes</Head><p style={{ margin: 0 }}>{liveN.length} on the site: {CATS.map(([k, l]) => `${count(k)} ${l.toLowerCase()}`).join(', ')}. {mine.length - liveN.length} not on the site yet.</p>
      {!count('snack') && !count('starter') && <p className="warn">No snacks or starters, so a snacks party has only drinks.</p>}
      <p style={{ ...small, margin: '4px 0 8px' }}>The shopping list and the to-do list are built from these dishes.</p><button className="chip" onClick={toDishes}>Edit the dishes</button></div>

    <h2 className="t" style={{ fontSize: 28, margin: '26px 0 4px' }}>The finished plan</h2><p style={{ ...small, margin: '0 0 12px' }}>Every category here is a card on the plan. Off or empty means it is not there. <button className="link" onClick={() => openOnSite('HomeStep6', i)}>See the plan</button></p>
    <Part w={w} id="invitation" name={core.invitation}><p style={small}>Up to three, in this order. Our own designs write the date, place and names by themselves (the words you see here are samples).</p>
      {c('invLine', 'Sentence of this world', 'text', { hint: 'Goes by itself on every invitation of this world, and on the menu card. Empty means there is no sentence. The host can change it for her own party.' })}{c('invLineHe', 'The same sentence in Hebrew (for the Hebrew invitation)')}
      <div style={{ display: 'flex', flexWrap: 'wrap' }}>{[1, 2, 3].map((n) => { const k = 'inv' + n; const v = w[k] || ''; const ours = /\/media\/inv-|1798619780330|1798620509248|1798632302890|2f3afea90d0bc4382df17cd7991048d8/.test(v) || v.startsWith('design:'); return <div key={k} style={{ width: 184 }}>{v.startsWith('design:') ? <div style={{ width: 168, margin: '6px 0' }}><div className="lbl" style={{ margin: 0 }}>Invitation {n}</div><div style={{ height: 130, display: 'grid', placeItems: 'center', border: '1.5px solid #2A1F1A', borderRadius: 10, fontSize: 13 }}>Plain colour, words only</div><button className="link" style={{ fontSize: 12 }} onClick={() => save('world', w.id, k, '')}>Remove</button></div> : c(k, 'Invitation ' + n, 'image')}
        {!v && <button className="link" style={{ fontSize: 12 }} onClick={() => save('world', w.id, k, 'design:' + DESIGNS[w.id][0])}>Use the plain colour design</button>}
        {v && !ours && <div style={{ width: 168 }}><Choice id={w.id} k={k + 'Mode'} label="Words" value={w[k + 'Mode'] || ''} options={[['', 'Already in the picture'], ['top', 'Write them at the top'], ['middle', 'Write them in the middle'], ['bottom', 'Write them at the bottom']]} />{w[k + 'Mode'] && c(k + 'Color', 'Colour of the words', 'color')}</div>}</div>; })}</div></Part>
    <Part w={w} id="menu" name={core.menu} why="no background picture"><p style={small}>The dishes people choose are written on this picture.</p>{c('menuBg', 'Background', 'image')}<div>{c('menuHead', 'Headings', 'color')}{c('menuText', 'Dishes', 'color')}</div>{!/\/media\/menu-bg\//.test(w.menuBg || '') && w.menuBg && <Choice id={w.id} k="menuArea" label="Where the dishes go" value={w.menuArea || 'bottom'} options={[['bottom', 'Lower half'], ['full', 'Whole page']]} />}</Part>
    <Part w={w} id="table" name={core.table}>{c('tableSnackImg', 'Photo: snack table', 'image')}{c('tableMealImg', 'Photo: full meal table', 'image')}{w.fullMeal && (!tablePhoto(w, 1) !== !tablePhoto(w, 0)) && <p style={small}>Only one photo is filled in. Parties of the other kind show the list without a photo.</p>}
      {c('shein', 'Shein board (the Share link)', 'link')}<TableItems w={w} mode="snacks" />{w.fullMeal && <TableItems w={w} mode="meal" />}</Part>
    <Part w={w} id="playlist" name={core.playlist} why="no Spotify link">{c('spotify', 'Spotify playlist', 'link', { hint: 'The songs on the plan come straight from this playlist.' })}</Part>
    <Part w={w} id="shopping" name={core.shopping} why="no dishes on the site"><p style={{ ...small, margin: 0 }}>Built from the dishes.</p></Part>
    <Part w={w} id="todo" name={core.todo} why="no dishes on the site"><p style={{ ...small, margin: 0 }}>Built from the dishes.</p></Part>
    {cats.map((k) => <Part key={k.id} w={w} id={k.id} name={k.name}><Cell key={k.id + w.id} id={w.id} k={k.id} label="Text, one line for each idea" type="long" value={w[k.id] || ''} />{c(k.id + 'Img', 'Picture', 'image')}{c(k.id + 'Pdf', 'File to print (PDF)', 'pdf')}{c(k.id + 'Link', 'Link', 'link')}</Part>)}
    <AddCategory />
    <div className="card" style={{ background: '#F1EAD9' }}><h3 style={{ margin: 0 }}>Private notes</h3><p style={{ ...small, margin: '2px 0' }}>Only here, never on the site.</p>{c('notes', 'Notes', 'long', { rowsN: 5 })}{c('invRefs', 'Invitation pins I like', 'long')}</div>
  </>);
}

function Shared() {
  const list = rows('section'); const cats = rows('cat'); const ws = rows('world');
  const move = async (entity, arr, i, d) => { const j = i + d; if (j < 0 || j >= arr.length) return; const o = arr.map((x) => x.id); [o[i], o[j]] = [o[j], o[i]]; for (let n = 0; n < o.length; n++) if (arr.find((x) => x.id === o[n]).sort !== n + 1) await save(entity, o[n], 'sort', n + 1); };
  const Arrows = ({ entity, arr, i }) => <span><button className="chip" aria-label="Move up" disabled={!i} onClick={() => move(entity, arr, i, -1)}>↑</button> <button className="chip" aria-label="Move down" disabled={i === arr.length - 1} onClick={() => move(entity, arr, i, 1)}>↓</button></span>;
  const addSec = () => saveNewRow('section', { id: 's' + Date.now().toString(36), slug: '', title: 'new section', on: false, sort: list.length + 1 });
  return (<><div className="card"><h3 style={{ marginTop: 0 }}>Pinterest sections</h3><p style={small}>The same in every world. Each one opens the section with this name on the world's own board, so the name in the address has to exist on all the boards.</p>
    {list.map((x, i) => <div key={x.id} data-row={x.id} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 10, alignItems: 'end', borderTop: '1px solid #2A1F1A22', padding: '4px 0' }}><Cell entity="section" id={x.id} k="title" label="Title on the page" value={x.title} /><Cell entity="section" id={x.id} k="slug" label="Name in the Pinterest address" value={x.slug} /><Cell entity="section" id={x.id} k="on" label="Show it" type="bool" value={x.on} /><div style={{ paddingBottom: 10, display: 'flex', gap: 10, alignItems: 'center' }}><Arrows entity="section" arr={list} i={i} /><Remove onYes={() => removeRow('section', x.id)} /></div></div>)}
    <button className="chip" style={{ marginTop: 8 }} onClick={addSec}>+ Add a section</button></div>
    <div className="card"><h3 style={{ marginTop: 0 }}>Categories on the finished plan</h3><p style={small}>Name and order, for all the worlds. What each one says is filled in per world.</p>
      {cats.map((x, i) => <div key={x.id} data-row={x.id} style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'end', borderTop: '1px solid #2A1F1A22', padding: '4px 0' }}><div style={{ flex: '1 1 200px' }}><Cell entity="cat" id={x.id} k="name" label="Name" value={x.name} /></div><span style={{ ...small, paddingBottom: 14, flex: '1 1 200px' }}>{(() => { const on = ws.filter((w) => partShown(w, x.id)); return on.length ? 'On the site in ' + on.map((w) => w.name).join(', ') : 'Not on the site in any world'; })()}</span><div style={{ paddingBottom: 10, display: 'flex', gap: 10, alignItems: 'center' }}><Arrows entity="cat" arr={cats} i={i} /><Remove onYes={() => removeRow('cat', x.id)} ask="Yes, remove from all worlds" /></div></div>)}</div>
    <AddCategory /></>);
}

const Pill = ({ on, children, onClick }) => <button className={'chip' + (on ? ' on' : '')} style={{ padding: '2px 8px', fontSize: 12 }} onClick={onClick}>{children}</button>;
const live = dishLive;
function Dishes({ w }) {
  const [cat, setCat] = useState('all'); const [q, setQ] = useState(''); const [open, setOpen] = useState(null); const [err, setErr] = useState('');
  const list = rows('dish').filter((d) => d.world === w.id && (cat === 'all' || (d.cats || []).includes(cat)) && (!q || d.name.toLowerCase().includes(q.toLowerCase())));
  const groups = [['On the site', list.filter(live)], ['Not on the site', list.filter((d) => !live(d))]].filter((g) => g[1].length);
  const add = async () => { const id = `new-${w.id}-${Date.now().toString(36)}`; setErr(await saveNewRow('dish', { id, world: w.id, name: 'New dish', hidden: false, ing: [], cats: cat === 'all' ? ['main'] : [cat], difficulty: '', allergens: [], kind: '', diet: [], costPerGuestILS: null, workMin: null, waitMin: null, makeAhead: false, finishAtServing: false, steps: [], recipeUrl: '', buyReady: false, src: 'admin' })); setOpen(id); };
  const put = async (...a) => setErr(await save(...a));
  const toggle = (d, k, arr, item) => put('dish', d.id, k, arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item]);
  return (<>
    <div className="row" style={{ marginBottom: 8, flexWrap: 'wrap' }}>
      <select className="in" aria-label="Type" style={{ maxWidth: 160 }} value={cat} onChange={(e) => setCat(e.target.value)}><option value="all">All types</option>{CATS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
      <input className="in" aria-label="Search" style={{ maxWidth: 200 }} placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
      <button className="btn" onClick={add}>+ Add a dish</button></div>
    <p className="sub" style={{ fontSize: 13 }}>A dish is on the site when it has a cost and a type. The shopping list comes from its ingredients, and the to-do list from its times.</p>{err && <p className="warn">Not saved: {err}</p>}
    {groups.map(([g, ds]) => <div key={g} className="card"><h3>{g} <span style={{ fontWeight: 400, fontSize: 14 }}>· {ds.length}</span></h3>
      {ds.map((d) => <div key={d.id} style={{ borderTop: '1px solid #2A1F1A22', padding: '6px 0' }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <button className="link" style={{ fontWeight: 700, textAlign: 'left' }} onClick={() => setOpen(open === d.id ? null : d.id)}>{open === d.id ? '▾' : '▸'} {d.name}</button>
          {live(d) ? <span style={{ fontSize: 11, background: '#CFE5B8', borderRadius: 8, padding: '1px 7px' }}>on the site</span> : <span style={{ fontSize: 11, background: '#E4DCCB', borderRadius: 8, padding: '1px 7px' }}>{d.hidden === true ? 'hidden' : 'needs ' + [!(d.costPerGuestILS > 0) && 'a cost', !(d.cats || []).length && 'a type'].filter(Boolean).join(' and ')}</span>}
          {CATS.map(([k, l]) => <Pill key={k} on={d.cats.includes(k)} onClick={() => toggle(d, 'cats', d.cats, k)}>{l}</Pill>)}
        </div>
        {open === d.id && <div style={{ padding: '8px 0 4px 18px' }}>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ flex: '2 1 240px' }}><Cell entity="dish" id={d.id} k="name" label="Name" type="text" value={d.name} /></div>
            <div><label className="lbl" style={{ margin: '6px 0 0' }}>Difficulty (only here)</label><select className="in" value={d.difficulty} onChange={(e) => put('dish', d.id, 'difficulty', e.target.value)}><option value="">–</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></div>
            <div style={{ width: 110 }}><Cell entity="dish" id={d.id} k="costPerGuestILS" label="Cost per guest ₪" type="num" value={d.costPerGuestILS} /></div>
            <div style={{ width: 110 }}><Cell entity="dish" id={d.id} k="workMin" label="Work (min)" type="num" value={d.workMin} /></div>
            <div style={{ width: 110 }}><Cell entity="dish" id={d.id} k="waitMin" label="Wait (min)" type="num" value={d.waitMin} /></div></div>
          <div style={{ margin: '4px 0' }}><b style={{ fontSize: 13 }}>Allergens: </b>{ALLERGENS.map((a) => <Pill key={a} on={d.allergens.includes(a)} onClick={() => toggle(d, 'allergens', d.allergens, a)}>{a}</Pill>)}</div>
          <div style={{ margin: '4px 0' }}><b style={{ fontSize: 13 }}>Type: </b>{[['dairy', 'Dairy'], ['meat', 'Meat'], ['fish', 'Fish'], ['pareve', 'Pareve']].map(([k, l]) => <Pill key={k} on={d.kind === k} onClick={() => put('dish', d.id, 'kind', d.kind === k ? '' : k)}>{l}</Pill>)} <b style={{ fontSize: 13, marginLeft: 10 }}>Diet: </b>{[['vegetarian', 'Vegetarian'], ['vegan', 'Vegan'], ['gluten_free', 'Gluten-free']].map(([k, l]) => <Pill key={k} on={d.diet.includes(k)} onClick={() => toggle(d, 'diet', d.diet, k)}>{l}</Pill>)}
            <Pill on={d.buyReady} onClick={() => put('dish', d.id, 'buyReady', !d.buyReady)}>Can be bought ready-made (only here)</Pill></div>
          <div style={{ margin: '4px 0' }}><b style={{ fontSize: 13 }}>When: </b><Pill on={d.makeAhead === true} onClick={() => put('dish', d.id, 'makeAhead', !d.makeAhead)}>Make it the day before</Pill> <Pill on={d.finishAtServing === true} onClick={() => put('dish', d.id, 'finishAtServing', !d.finishAtServing)}>Finish just before serving</Pill></div>
          <Cell entity="dish" id={d.id} k="ingText" label="Ingredients per guest, one per line: amount, unit, name (for example: 85 g Tomatoes). This builds the shopping list." type="long" value={d.ingText ?? ingToText(d.ing)} />
          <div style={{ margin: '4px 0' }}><Pill on={d.hidden === true} onClick={() => put('dish', d.id, 'hidden', !(d.hidden === true))}>Hide from the site</Pill> <span style={{ fontSize: 12, opacity: .7 }}>A dish shows on the site when it has a cost and a type. A snacks party shows “Snack” and “Starter” dishes and drinks.</span> <Remove onYes={() => removeRow('dish', d.id)}>Delete the dish</Remove></div>
          <Cell entity="dish" id={d.id} k="recipeUrl" label="Link to a recipe (shown when no steps are written)" type="link" value={d.recipeUrl} />
          <Cell entity="dish" id={d.id} k="stepsText" label="The recipe, one step per line" type="long" value={d.stepsText ?? (d.steps || []).join('\n')} />
        </div>}
      </div>)}</div>)}
  </>);
}


export default function AdminContent() {
  useTick(); const [tab, setTab] = useState('world'); const [sel, setSel] = useState(0); const ws = rows('world');
  return (<><p className="sub" style={{ fontSize: 14 }}>The site reads this page. What you change saves by itself and shows on the site right away; what is empty or off is not there.</p>
    <div className="row" style={{ marginBottom: 12 }}>{[['world', 'Worlds'], ['dish', 'Dishes'], ['all', 'All worlds: sections and categories']].map(([k, l]) => <button key={k} className={'chip' + (tab === k ? ' on' : '')} onClick={() => setTab(k)}>{l}</button>)}</div>
    {tab !== 'all' && <div className="row" style={{ marginBottom: 12 }}>{ws.map((w, i) => <button key={w.id} className={'chip' + (sel === i ? ' on' : '')} onClick={() => setSel(i)}><span style={{ display: 'inline-block', width: 13, height: 13, borderRadius: 7, background: w.colorMain, marginRight: 6, verticalAlign: -1 }} />{w.name}</button>)}</div>}
    {tab === 'world' && <World key={ws[sel].id} w={ws[sel]} i={sel} toDishes={() => setTab('dish')} />}{tab === 'dish' && <Dishes key={ws[sel].id} w={ws[sel]} />}{tab === 'all' && <Shared />}</>);
}
