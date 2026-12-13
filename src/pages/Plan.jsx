import React, { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import Shell, { Wave, Progress } from './Shell';
import { WORLDS, BUDGETS } from '../lib/themes';
import { DISHES, SECS, SEC_LABEL } from '../lib/data';
import { menuOf, autoMenu, metaOf, altsFor, allergyHit, costOf, costLine, budgetNote, dietNotes, shek, fmtClock } from '../lib/engine';

const LABELS = ['When and where', 'The food', 'The invitation', 'What to serve'];
const DIETS = ['Kosher', 'Vegetarian', 'Vegan', 'Gluten-free'];

function Bar({ back, next, nextLabel = 'Next', disabled }) {
  return (
    <div className="bar">
      <Link to={back} className="link">Back</Link>
      <button className="btn" onClick={next} disabled={disabled}>{nextLabel} →</button>
    </div>
  );
}
function Head({ P, step, title, sub }) {
  const w = WORLDS[P.world];
  return (<><Progress cur={step} labels={LABELS} /><h1 className="t">{title}</h1><Wave color={w.acc} />{sub && <p className="sub">{sub}</p>}</>);
}

function Step1({ P, update, nav }) {
  const w = WORLDS[P.world];
  const times = [];
  for (let m = 900; m <= 1320; m += 30) times.push(m);
  return (<>
    <Head P={P} step={1} title={`Your ${w.night.toLowerCase()}`} sub="Three answers and we build the rest." />
    <div className="card">
      <label className="lbl" htmlFor="date">Date</label>
      <input id="date" type="date" className="in" value={P.date} onChange={(e) => update({ date: e.target.value })} />
      <label className="lbl" htmlFor="time">Guests arrive at</label>
      <select id="time" className="in" value={P.start} onChange={(e) => update({ start: +e.target.value })}>{times.map((m) => <option key={m} value={m}>{fmtClock(m)}</option>)}</select>
      <label className="lbl" htmlFor="place">Where</label>
      <input id="place" className="in" placeholder="My place, the roof, the park..." value={P.place} onChange={(e) => update({ place: e.target.value })} />
      <span className="lbl">How many guests</span>
      <div className="counter"><button aria-label="Fewer guests" onClick={() => update({ guests: Math.max(2, P.guests - 1) })}>−</button><b>{P.guests}</b><button aria-label="More guests" onClick={() => update({ guests: Math.min(60, P.guests + 1) })}>+</button></div>
    </div>
    <Bar back="/" next={() => nav('/plan/2')} />
  </>);
}

function Step2({ P, update, nav }) {
  const setD = (i, v) => update((p) => ({ diet: p.diet.map((x, j) => (j === i ? Math.max(0, v) : x)), slots: null }));
  return (<>
    <Head P={P} step={2} title="Now, the food" />
    <div className="card">
      <span className="lbl" style={{ marginTop: 0 }}>Budget feel</span>
      <div className="row">{BUDGETS.map((b, i) => <button key={i} className={'chip' + (P.bud === i ? ' on' : '')} onClick={() => update({ bud: i, slots: null })}>{b[2]}</button>)}</div>
      <p className="sub" style={{ marginTop: 10, fontSize: 14 }}>{shek(BUDGETS[P.bud][0])}–{BUDGETS[P.bud][1]} a guest, about {shek(BUDGETS[P.bud][0] * P.guests)}–{shek(BUDGETS[P.bud][1] * P.guests)} in all, food and drinks.</p>
    </div>
    <div className="card">
      <span className="lbl" style={{ marginTop: 0 }}>Special food needs</span>
      <p className="sub" style={{ fontSize: 14, margin: '2px 0 8px' }}>How many of your guests, per need. Leave 0 if none.</p>
      {DIETS.map((d, i) => (
        <div key={d} className="dish" style={{ alignItems: 'center' }}>
          <span>{d}</span>
          <div className="counter"><button aria-label={`Fewer ${d}`} onClick={() => setD(i, P.diet[i] - 1)}>−</button><b style={{ fontSize: 22, minWidth: 30 }}>{P.diet[i]}</b><button aria-label={`More ${d}`} onClick={() => setD(i, P.diet[i] + 1)}>+</button></div>
        </div>
      ))}
      <label className="lbl" htmlFor="al">Any allergy? We keep those dishes safe, and mark allergens.</label>
      <input id="al" className="in" placeholder="e.g. 1 guest, peanuts" value={P.allergy} onChange={(e) => update({ allergy: e.target.value, slots: null })} />
    </div>
    <Bar back="/plan/1" next={() => nav('/plan/3')} />
  </>);
}

function Step3({ P, update, nav }) {
  const w = WORLDS[P.world];
  const when = P.date ? new Date(P.date + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Date to come';
  return (<>
    <Head P={P} step={3} title="Your invitation" sub="This is what your guests get on WhatsApp." />
    <div className="poster" style={{ borderColor: w.acc }}>
      <div className="hand">Join us for</div>
      <h2>{w.night}</h2>
      <p style={{ margin: '14px 0 0', lineHeight: 1.6 }}>{when}<br />{fmtClock(P.start)}<br />{P.place || 'Place to come'}</p>
      <div className="hand" style={{ marginTop: 14 }}>{w.cheer}</div>
    </div>
    <details className="card">
      <summary style={{ cursor: 'pointer', fontWeight: 600 }}>Add details for your guests (optional)</summary>
      {[['parking', 'Parking'], ['entry', 'How to get in'], ['dress', 'Dress code']].map(([k, l]) => (<div key={k}><label className="lbl" htmlFor={k}>{l}</label><input id={k} className="in" value={P[k]} onChange={(e) => update({ [k]: e.target.value })} /></div>))}
      <label className="lbl" style={{ display: 'flex', gap: 10, alignItems: 'center' }}><input type="checkbox" checked={P.chipOn} onChange={(e) => update({ chipOn: e.target.checked })} /> Let guests chip in</label>
      {P.chipOn && <input className="in" placeholder="Payment link (Bit, PayBox...)" value={P.chiplink} onChange={(e) => update({ chiplink: e.target.value })} />}
    </details>
    <Bar back="/plan/2" next={() => nav('/plan/4')} nextLabel="Use this one" />
  </>);
}

function Step4({ P, update, nav }) {
  const w = WORLDS[P.world];
  const slots = menuOf(P);
  const [open, setOpen] = useState(null);
  const swap = (oldId, newId) => { update({ slots: slots.map((x) => (x === oldId ? newId : x)) }); setOpen(null); };
  const remove = (id) => update({ slots: slots.filter((x) => x !== id) });
  return (<>
    <Head P={P} step={4} title={w.table} sub={w.lead} />
    <div className="cost"><b>{costLine(P)}</b></div>
    <p className="sub" style={{ fontSize: 14 }}>{budgetNote(P)}</p>
    {dietNotes(P).map((n, i) => <p key={i} className="sub" style={{ fontSize: 14, margin: '0 0 6px' }}>{n}</p>)}
    {SECS.map((sec) => {
      const ids = slots.filter((id) => DISHES[id].category === sec);
      if (!ids.length) return null;
      return (<div key={sec}><div className="sec" style={{ color: w.acc === '#161319' ? 'inherit' : w.acc }}>{SEC_LABEL[sec]}</div>
        {ids.map((id) => { const d = DISHES[id]; const hit = allergyHit(P, d); return (
          <div key={id}><div className="dish"><div><b>{d.name}</b>{hit && <span className="pill warn">contains {hit}</span>}<small>{metaOf(P, id)}</small></div>
            <div><button className="link" onClick={() => setOpen(open === id ? null : id)}>Swap</button><button className="link" aria-label={`Remove ${d.name}`} onClick={() => remove(id)}>✕</button></div></div>
            {open === id && <div className="alt">{altsFor(P, id).map((a) => <div key={a.id} className="dish" style={{ borderBottom: 0, padding: '6px 0' }}><span>{a.name}<small>{shek(a.costPerGuestILS * P.guests)}</small></span><button className="link" onClick={() => swap(id, a.id)}>Use this</button></div>)}</div>}
          </div>); })}
      </div>);
    })}
    <p style={{ marginTop: 18 }}><button className="link" onClick={() => update({ slots: autoMenu(P) })}>Reset to our suggestion</button></p>
    <Bar back="/plan/3" next={() => nav('/loading')} nextLabel="Show me my party" />
  </>);
}

export default function Plan({ P, update }) {
  const { step } = useParams(); const nav = useNavigate();
  const C = { 1: Step1, 2: Step2, 3: Step3, 4: Step4 }[step] || Step1;
  return <Shell world={P.world}><C P={P} update={update} nav={nav} /></Shell>;
}
