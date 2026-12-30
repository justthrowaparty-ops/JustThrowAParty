import React, { useEffect, useRef, useState } from 'react';
import { rows, save, saveNewRow, upload, onContent, WORLD_FIELDS, missing, FIELD_REQ, FIELD_OFF } from '../lib/content';
import { ingToText } from '../lib/dishes';

const CATS = [['starter', 'Starter'], ['main', 'Main'], ['dessert', 'Dessert'], ['drink', 'Drink'], ['snack', 'Snack']];
const ALLERGENS = ['gluten', 'dairy', 'eggs', 'fish', 'nuts', 'sesame', 'soy', 'sulfites'];
const na = (v) => v === 'n/a';
const useTick = () => { const [, b] = useState(0); useEffect(() => onContent(() => b((x) => x + 1)), []); };
const isImg = (u) => /\.(png|jpe?g|webp|gif|svg)(\?|$)/i.test(u || '') || /\/media\//.test(u || '') && !/\.pdf/i.test(u);

function Save({ s }) { return <span style={{ fontSize: 12, marginLeft: 6, color: s === 'err' ? '#B3202A' : '#6F9B2B' }}>{s === 'saving' ? 'saving…' : s === 'ok' ? 'saved' : s && s !== 'err' ? s : ''}</span>; }

function Cell({ entity, id, k, label, type, value, folder }) {
  const [v, setV] = useState(value ?? ''); const [st, setSt] = useState(''); const file = useRef();
  useEffect(() => { setV(value ?? ''); }, [value]);
  const commit = async (nv) => { setSt('saving'); const e = await save(entity, id, k, nv); setSt(e || 'ok'); if (e) setSt(e); else setTimeout(() => setSt(''), 1500); };
  if (na(value)) return <div className="lbl" style={{ opacity: .5, margin: '6px 0' }}>{label}: not needed in this world <button className="link" onClick={() => commit('')}>(needed after all)</button></div>;
  const pick = async (e) => { const f = e.target.files[0]; if (!f) return; setSt('uploading…'); const r = await upload(f, folder); if (r.error) return setSt(r.error); setV(r.url); commit(r.url); };
  if (type === 'color') return <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, margin: '4px 12px 4px 0' }}><input type="color" value={v || '#000000'} onChange={(e) => setV(e.target.value)} onBlur={() => v !== value && commit(v)} style={{ width: 38, height: 30, padding: 0, border: '1.5px solid #2A1F1A', borderRadius: 6 }} /><span style={{ fontSize: 13 }}>{label}<br /><code>{v}</code></span><Save s={st} /></label>;
  if (type === 'image' || type === 'pdf') {
    return (<div style={{ display: 'inline-block', verticalAlign: 'top', width: 168, margin: '6px 10px 6px 0' }}>
      <div className="lbl" style={{ margin: 0 }}>{label}{type === 'pdf' && ' (PDF)'}<Save s={st} /></div>
      <div onClick={() => file.current.click()} style={{ height: 118, border: '1.5px dashed #2A1F1A', borderRadius: 10, background: '#FFFBF1', display: 'grid', placeItems: 'center', cursor: 'pointer', overflow: 'hidden', fontSize: 13, textAlign: 'center' }}>
        {v ? (type === 'image' ? <img src={v} alt={label} style={{ maxWidth: '100%', maxHeight: 118, objectFit: 'contain' }} /> : <a href={v} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>Open the PDF</a>) : <span style={{ opacity: .6 }}>+ Add {type === 'image' ? 'picture' : 'PDF'}</span>}
      </div>
      <input ref={file} type="file" accept={type === 'image' ? 'image/*' : 'application/pdf'} onChange={pick} style={{ display: 'none' }} />
      <input className="in" placeholder="or paste a link" value={v} onChange={(e) => setV(e.target.value)} onBlur={() => v !== (value ?? '') && commit(v)} style={{ fontSize: 12, padding: '4px 6px', marginTop: 4 }} />
      {v && <button className="link" style={{ fontSize: 12 }} onClick={() => { setV(''); commit(''); }}>Remove</button>}
    </div>);
  }
  const common = { className: 'in', value: v, onChange: (e) => setV(e.target.value), onBlur: () => v !== (value ?? '') && commit(type === 'num' ? v : v) };
  return (<div style={{ margin: '6px 0' }}><label className="lbl" style={{ margin: 0 }}>{label}<Save s={st} /></label>
    {type === 'long' ? <textarea rows={3} {...common} /> : <div style={{ display: 'flex', gap: 6 }}><input {...common} type={type === 'num' ? 'number' : 'text'} />{type === 'link' && v && <a href={v} target="_blank" rel="noreferrer" style={{ alignSelf: 'center' }}>Open</a>}</div>}</div>);
}

const Swatches = ({ w }) => <span style={{ display: 'inline-flex', gap: 3, verticalAlign: 'middle' }}>{[w.colorMain, w.flag1, w.flag2, w.flag3].map((c, i) => <span key={i} title={c} style={{ width: 16, height: 16, borderRadius: 8, background: c, border: '1px solid #2A1F1A22' }} />)}</span>;

const ALL_FIELDS = WORLD_FIELDS.flatMap((g) => g.items.map((i) => [...i, g.g]));
const useShown = () => {
  const [sh, setSh] = useState(() => { try { return JSON.parse(localStorage.getItem('jtap_admin_show') || '[]'); } catch (e) { return []; } });
  const add = (k) => { const n = [...new Set([...sh, k])]; setSh(n); try { localStorage.setItem('jtap_admin_show', JSON.stringify(n)); } catch (e) {} };
  return [sh, add];
};
// is this field hidden (not needed / switched off) for this world?
const isHidden = (k, w, shown) => (na(w[k]) && !shown.includes(k + '@' + w.id) ? true : FIELD_OFF.has(k) && !shown.includes(k));

function AddBack({ w, shown, add, onClose }) {
  const items = ALL_FIELDS.filter(([k]) => isHidden(k, w, shown));
  return (<div onClick={onClose} style={{ position: 'fixed', inset: 0, background: '#2A1F1A99', display: 'grid', placeItems: 'center', zIndex: 50 }}>
    <div className="card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 460, width: '92%', maxHeight: '80vh', overflow: 'auto' }}>
      <h3 style={{ marginTop: 0 }}>Fields you are not seeing</h3>
      {items.length === 0 && <div className="lbl">Everything is on the page.</div>}
      {items.map(([k, l, t, g]) => <div key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0', borderTop: '1px solid #2A1F1A22' }}><span>{l}{t === 'pdf' ? ' (PDF)' : ''} <span style={{ fontSize: 12, opacity: .6 }}>· {g}{na(w[k]) ? ' · not needed in this world' : ''}</span></span><button className="chip" onClick={async () => { if (na(w[k])) await save('world', w.id, k, ''); add(na(w[k]) ? k + '@' + w.id : k); }}>Add</button></div>)}
      <div style={{ marginTop: 10, textAlign: 'right' }}><button className="chip on" onClick={onClose}>Close</button></div>
    </div></div>);
}

function Worlds() {
  const [mode, setMode] = useState('world'); const [sel, setSel] = useState(null); const [grp, setGrp] = useState(0); const [pop, setPop] = useState(false);
  const [shown, add] = useShown();
  const ws = rows('world');
  const vis = (k, w) => !isHidden(k, w, shown);
  const group = WORLD_FIELDS[grp];
  const star = (l, k) => (FIELD_REQ.has(k) ? '★ ' + l : l);
  return (<>
    <div className="row" style={{ marginBottom: 10 }}>
      <b style={{ alignSelf: 'center' }}>Show by:</b>
      <button className={'chip' + (mode === 'world' ? ' on' : '')} onClick={() => setMode('world')}>World</button>
      <button className={'chip' + (mode === 'type' ? ' on' : '')} onClick={() => setMode('type')}>Type</button>
      <button className={'chip' + (mode === 'cover' ? ' on' : '')} onClick={() => setMode('cover')}>What is missing</button>
      <span style={{ flex: 1 }} />
      <button className="chip" onClick={() => setPop(true)}>+ Add a field back</button>
    </div>
    {mode === 'world' && <>
      <div className="row" style={{ marginBottom: 10 }}>{ws.map((w) => <button key={w.id} className={'chip' + ((sel || ws[0].id) === w.id ? ' on' : '')} onClick={() => setSel(w.id)}><Swatches w={w} /> {w.name}</button>)}</div>
      {ws.filter((w) => w.id === (sel || ws[0].id)).map((w) => {
        const fields = ALL_FIELDS.filter(([k]) => vis(k, w));
        const req = fields.filter(([k]) => FIELD_REQ.has(k)); const opt = fields.filter(([k]) => !FIELD_REQ.has(k));
        const block = (title, list) => list.length > 0 && <div style={{ marginBottom: 12 }}><h4 style={{ margin: '8px 0 2px' }}>{title}</h4>{list.map(([k, l, t]) => <Cell key={k + w.id} entity="world" id={w.id} k={k} label={star(l, k)} type={t} value={w[k]} folder={`worlds/${w.id}`} />)}</div>;
        return <div key={w.id} className="card"><h3>{w.name} <span style={{ fontWeight: 400, fontSize: 14 }}>· {missing(w)} required fields still empty</span></h3>
          {block('★ Required', req)}{block('Optional', opt)}
          {pop && <AddBack w={w} shown={shown} add={add} onClose={() => setPop(false)} />}</div>;
      })}
    </>}
    {mode === 'type' && <>
      <div className="row" style={{ marginBottom: 10 }}>{WORLD_FIELDS.map((g, i) => <button key={g.g} className={'chip' + (grp === i ? ' on' : '')} onClick={() => setGrp(i)}>{g.g}</button>)}</div>
      {group.items.filter(([k]) => ws.some((w) => vis(k, w))).sort((a, b) => (FIELD_REQ.has(b[0]) ? 1 : 0) - (FIELD_REQ.has(a[0]) ? 1 : 0)).map(([k, l, t]) => <div key={k} className="card"><h3>{star(l, k)}{t === 'pdf' && ' (PDF)'}</h3>
        <div style={{ display: 'grid', gridTemplateColumns: t === 'image' || t === 'pdf' || t === 'color' ? 'repeat(auto-fill,minmax(180px,1fr))' : 'repeat(auto-fill,minmax(300px,1fr))', gap: 10 }}>
          {ws.filter((w) => vis(k, w)).map((w) => <div key={w.id}><div style={{ fontWeight: 700, fontSize: 13 }}>{w.name}</div><Cell entity="world" id={w.id} k={k} label="" type={t} value={w[k]} folder={`worlds/${w.id}`} /></div>)}
        </div></div>)}
    </>}
    {mode === 'cover' && <div className="card"><h3>What is still missing (required fields)</h3><table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}><thead><tr><th style={{ textAlign: 'left' }}>Field</th>{ws.map((w) => <th key={w.id} title={w.name} style={{ fontSize: 11, fontWeight: 600 }}><span style={{ display: 'inline-block', width: 14, height: 14, borderRadius: 7, background: w.colorMain }} /><br />{w.name.split(' ')[0]}</th>)}</tr></thead>
      <tbody>{ALL_FIELDS.filter(([k, , t]) => FIELD_REQ.has(k) && t !== 'color' && t !== 'num').map(([k, l, t]) => <tr key={k} style={{ borderTop: '1px solid #2A1F1A22' }}><td style={{ padding: '3px 0' }}>★ {l}{t === 'pdf' ? ' (PDF)' : ''}</td>{ws.map((w) => <td key={w.id} style={{ textAlign: 'center' }}>{na(w[k]) ? <span style={{ opacity: .4 }}>—</span> : w[k] ? <span style={{ color: '#4C8A1F' }}>✓</span> : <span style={{ color: '#B3202A' }}>●</span>}</td>)}</tr>)}</tbody></table></div>}
    {pop && mode !== 'world' && <AddBack w={ws[0]} shown={shown} add={add} onClose={() => setPop(false)} />}
  </>);
}

const Pill = ({ on, children, onClick }) => <button className={'chip' + (on ? ' on' : '')} style={{ padding: '2px 8px', fontSize: 12 }} onClick={onClick}>{children}</button>;
const live = (d) => d.costPerGuestILS > 0 && (d.cats || []).length > 0 && d.hidden !== true;
function Dishes() {
  const [world, setWorld] = useState('all'); const [cat, setCat] = useState('all'); const [q, setQ] = useState(''); const [group, setGroup] = useState('world'); const [open, setOpen] = useState(null);
  const ws = rows('world'); const wn = (id) => ws.find((w) => w.id === id)?.name || id;
  let list = rows('dish').filter((d) => (world === 'all' || d.world === world) && (cat === 'all' || d.cats.includes(cat)) && (!q || d.name.toLowerCase().includes(q.toLowerCase())));
  const groups = {}; list.forEach((d) => { const ks = group === 'world' ? [d.world] : d.cats.length ? d.cats : ['none']; ks.forEach((k) => (groups[k] = groups[k] || []).push(d)); });
  const add = async () => { const w = world === 'all' ? ws[0].id : world; const id = `new-${w}-${Date.now().toString(36)}`; await saveNewRow('dish', { id, world: w, name: 'New dish', hidden: false, ing: [], cats: cat === 'all' ? ['main'] : [cat], difficulty: '', allergens: [], kind: '', diet: [], costPerGuestILS: null, workMin: null, waitMin: null, makeAhead: false, finishAtServing: false, steps: [], recipeUrl: '', buyReady: false, src: 'admin' }); setOpen(id); };
  const toggle = (d, k, arr, item) => save('dish', d.id, k, arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item]);
  return (<>
    <div className="row" style={{ marginBottom: 8, flexWrap: 'wrap' }}>
      <select className="in" style={{ maxWidth: 200 }} value={world} onChange={(e) => setWorld(e.target.value)}><option value="all">All worlds</option>{ws.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select>
      <select className="in" style={{ maxWidth: 160 }} value={cat} onChange={(e) => setCat(e.target.value)}><option value="all">All types</option>{CATS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
      <input className="in" style={{ maxWidth: 200 }} placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
      <span style={{ alignSelf: 'center' }}>Group by</span><button className={'chip' + (group === 'world' ? ' on' : '')} onClick={() => setGroup('world')}>World</button><button className={'chip' + (group === 'cat' ? ' on' : '')} onClick={() => setGroup('cat')}>Type</button>
      <button className="btn" onClick={add}>+ Add a dish</button></div>
    <p className="sub" style={{ fontSize: 13 }}>{list.length} dishes. “From doc” dishes came from the old worlds document and still need allergens, difficulty, cost and a recipe.</p>
    {Object.entries(groups).map(([g, ds]) => <div key={g} className="card"><h3>{group === 'world' ? wn(g) : (CATS.find((c) => c[0] === g) || [0, 'No type'])[1]} <span style={{ fontWeight: 400, fontSize: 14 }}>· {ds.length}</span></h3>
      {ds.map((d) => <div key={d.id} style={{ borderTop: '1px solid #2A1F1A22', padding: '6px 0' }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <button className="link" style={{ fontWeight: 700, textAlign: 'left' }} onClick={() => setOpen(open === d.id ? null : d.id)}>{open === d.id ? '▾' : '▸'} {d.name}</button>
          {group === 'cat' && <span style={{ fontSize: 12, opacity: .7 }}>{wn(d.world)}</span>}
          {d.src === 'doc' && <span style={{ fontSize: 11, background: '#F5E3A0', borderRadius: 8, padding: '1px 7px' }}>from doc</span>}
          {live(d) ? <span style={{ fontSize: 11, background: '#CFE5B8', borderRadius: 8, padding: '1px 7px' }}>on the site</span> : <span style={{ fontSize: 11, background: '#E4DCCB', borderRadius: 8, padding: '1px 7px' }}>not on the site: needs a cost and a type</span>}
          {CATS.map(([k, l]) => <Pill key={k} on={d.cats.includes(k)} onClick={() => toggle(d, 'cats', d.cats, k)}>{l}</Pill>)}
        </div>
        {open === d.id && <div style={{ padding: '8px 0 4px 18px' }}>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ flex: '2 1 240px' }}><Cell entity="dish" id={d.id} k="name" label="Name" type="text" value={d.name} /></div>
            <div><label className="lbl" style={{ margin: '6px 0 0' }}>Difficulty</label><select className="in" value={d.difficulty} onChange={(e) => save('dish', d.id, 'difficulty', e.target.value)}><option value="">–</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></div>
            <div style={{ width: 110 }}><Cell entity="dish" id={d.id} k="costPerGuestILS" label="Cost per guest ₪" type="num" value={d.costPerGuestILS} /></div>
            <div style={{ width: 110 }}><Cell entity="dish" id={d.id} k="workMin" label="Work (min)" type="num" value={d.workMin} /></div>
            <div style={{ width: 110 }}><Cell entity="dish" id={d.id} k="waitMin" label="Wait (min)" type="num" value={d.waitMin} /></div></div>
          <div style={{ margin: '4px 0' }}><b style={{ fontSize: 13 }}>Allergens: </b>{ALLERGENS.map((a) => <Pill key={a} on={d.allergens.includes(a)} onClick={() => toggle(d, 'allergens', d.allergens, a)}>{a}</Pill>)}</div>
          <div style={{ margin: '4px 0' }}><b style={{ fontSize: 13 }}>Type: </b>{[['dairy', 'Dairy'], ['meat', 'Meat'], ['fish', 'Fish'], ['pareve', 'Pareve']].map(([k, l]) => <Pill key={k} on={d.kind === k} onClick={() => save('dish', d.id, 'kind', d.kind === k ? '' : k)}>{l}</Pill>)} <b style={{ fontSize: 13, marginLeft: 10 }}>Diet: </b>{[['vegetarian', 'Vegetarian'], ['vegan', 'Vegan'], ['gluten_free', 'Gluten-free']].map(([k, l]) => <Pill key={k} on={d.diet.includes(k)} onClick={() => toggle(d, 'diet', d.diet, k)}>{l}</Pill>)}
            <Pill on={d.buyReady} onClick={() => save('dish', d.id, 'buyReady', String(!d.buyReady))}>Can be bought ready-made</Pill></div>
          <Cell entity="dish" id={d.id} k="ingText" label="Ingredients per guest, one per line: amount, unit, name (for example: 85 g Tomatoes). This builds the shopping list." type="long" value={d.ingText ?? ingToText(d.ing)} />
          <div style={{ margin: '4px 0' }}><Pill on={d.hidden === true} onClick={() => save('dish', d.id, 'hidden', String(!(d.hidden === true)))}>Hide from the site</Pill> <span style={{ fontSize: 12, opacity: .7 }}>A dish shows on the site when it has a cost and a type. In snacks mode, “Snack” and “Starter” dishes show with the drinks.</span></div>
          <Cell entity="dish" id={d.id} k="recipeUrl" label="Link to a recipe" type="link" value={d.recipeUrl} />
          <Cell entity="dish" id={d.id} k="stepsText" label="Or write the recipe (one step per line)" type="long" value={d.stepsText ?? (d.steps || []).join('\n')} />
        </div>}
      </div>)}</div>)}
  </>);
}

function Decor() {
  const [world, setWorld] = useState('all'); const ws = rows('world'); const wn = (id) => ws.find((w) => w.id === id)?.name || id;
  const list = rows('decor').filter((d) => world === 'all' || d.world === world);
  const add = async () => { const w = world === 'all' ? ws[0].id : world; await saveNewRow('decor', { id: `decor-${w}-${Date.now().toString(36)}`, world: w, type: 'decor', name: 'New idea', needs: '', img: '' }); };
  return (<><div className="row" style={{ marginBottom: 8 }}><select className="in" style={{ maxWidth: 220 }} value={world} onChange={(e) => setWorld(e.target.value)}><option value="all">All worlds</option>{ws.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select><button className="btn" onClick={add}>+ Add an idea</button></div>
    {ws.filter((w) => world === 'all' || w.id === world).map((w) => <div key={w.id} className="card"><h3>{w.name}</h3>
      {list.filter((d) => d.world === w.id).map((d) => <div key={d.id} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', borderTop: '1px solid #2A1F1A22', padding: '4px 0', alignItems: 'flex-start' }}>
        <div style={{ flex: '1 1 220px' }}><Cell entity="decor" id={d.id} k="name" label={d.type === 'table' ? 'Table idea' : 'Decoration idea'} type="text" value={d.name} /></div>
        <div style={{ flex: '1 1 220px' }}><Cell entity="decor" id={d.id} k="needs" label="What you need for it" type="text" value={d.needs} /></div>
        <Cell entity="decor" id={d.id} k="img" label="Picture" type="image" value={d.img} folder={`decor/${w.id}`} /></div>)}</div>)}</>);
}

export default function AdminContent() {
  useTick(); const [ent, setEnt] = useState('world');
  return (<><p className="sub" style={{ fontSize: 14 }}>This is the table behind the site. A change you make here is saved at once and shows on the site. Pictures and PDFs are uploaded straight into the box.</p>
    <div className="row" style={{ marginBottom: 10 }}>{[['world', 'Worlds'], ['dish', 'Dishes'], ['decor', 'Decor and table']].map(([k, l]) => <button key={k} className={'chip' + (ent === k ? ' on' : '')} onClick={() => setEnt(k)}>{l}</button>)}</div>
    {ent === 'world' && <Worlds />}{ent === 'dish' && <Dishes />}{ent === 'decor' && <Decor />}</>);
}
