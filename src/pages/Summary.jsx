import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Shell, { Wave } from './Shell';
import { WORLDS } from '../lib/themes';
import { DISHES, SECS, SEC_LABEL } from '../lib/data';
import { menuOf, metaOf, costLine, budgetNote, todoOf, shopItems, shopAisles, fmtClock } from '../lib/engine';
import { inviteUrl } from '../lib/share';

export default function Summary({ P, reset }) {
  const w = WORLDS[P.world]; const [tab, setTab] = useState('plan');
  const slots = menuOf(P); const items = shopItems(P);
  const msg = `You're invited to a ${w.night}! ${P.date || ''} ${fmtClock(P.start)}${P.place ? ', ' + P.place : ''}. Details: ${inviteUrl(P)}`;
  const when = P.date ? new Date(P.date + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) : 'soon';
  return (
    <Shell world={P.world}>
      <div className="hand" style={{ fontSize: 30, color: w.acc }}>{w.cheer}</div>
      <h1 className="t">Your {w.night.toLowerCase()} is ready</h1><Wave color={w.acc} />
      <p className="sub">{w.night} for {P.guests} guests, {when}, {fmtClock(P.start)}.</p>
      <div className="card" style={{ background: 'rgba(243,208,87,.35)' }}>
        <div className="cost"><b>{costLine(P)}</b></div><p className="sub" style={{ margin: '6px 0 0', fontSize: 14 }}>{budgetNote(P)}</p>
      </div>
      <p><a className="btn" data-track="whatsapp_share" href={'https://wa.me/?text=' + encodeURIComponent(msg)} target="_blank" rel="noreferrer">Send on WhatsApp</a></p>
      <div className="tabs" role="tablist">{[['plan', 'Plan'], ['shop', 'Shopping'], ['menu', 'Menu']].map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={'chip' + (tab === k ? ' on' : '')} onClick={() => setTab(k)}>{l}</button>)}</div>
      {tab === 'plan' && <div className="card todo"><h3>to do</h3><p className="sub" style={{ fontSize: 14 }}>Slow dishes first, everything done before guests arrive.</p>{todoOf(P).map((g) => <div key={g.when}><b>{g.when}</b><ul>{g.items.map((x, i) => <li key={i}>{x}</li>)}</ul></div>)}</div>}
      {tab === 'shop' && <div className="card">{shopAisles().map((a) => { const L = items.filter((x) => x.a === a); if (!L.length) return null; return (<div key={a}><div className="sec" style={{ fontSize: 20 }}>{a}</div>{L.map((x) => <div key={x.id} className="dish"><div><b>{x.n}</b>{x.basic && <span className="pill">you probably have it</span>}<small>{x.d.join(', ')}</small></div><span>{x.q}</span></div>)}</div>); })}</div>}
      {tab === 'menu' && <div className="card">{SECS.map((s) => { const ids = slots.filter((id) => DISHES[id].category === s); if (!ids.length) return null; return (<div key={s}><div className="sec">{SEC_LABEL[s]}</div>{ids.map((id) => <div key={id} className="dish"><div><b>{DISHES[id].name}</b><small>{metaOf(P, id)}</small></div></div>)}</div>); })}</div>}
      <p style={{ marginTop: 22 }}><Link to="/plan/4" className="link">Change the menu</Link> · <Link to="/" onClick={reset} className="link">Plan another party</Link></p>
    </Shell>
  );
}
