import React from 'react';
import { useSearchParams } from 'react-router-dom';
import Shell from './Shell';
import { WORLDS } from '../lib/themes';
import { decodePlan } from '../lib/share';
import { fmtClock } from '../lib/engine';

export default function Invite() {
  const [q] = useSearchParams(); const D = decodePlan(q.get('d') || '');
  if (!D) return <Shell><h1 className="t">This invitation link is broken</h1><p className="sub">Ask your host to send it again.</p></Shell>;
  const w = WORLDS[D.w] || WORLDS[0];
  const when = D.d ? new Date(D.d + 'T12:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) : 'Date to come';
  const ics = 'data:text/calendar;charset=utf8,' + encodeURIComponent(['BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT', 'SUMMARY:' + w.night, D.d ? 'DTSTART:' + D.d.replace(/-/g, '') + 'T' + String(Math.floor(D.t / 60)).padStart(2, '0') + String(D.t % 60).padStart(2, '0') + '00' : '', 'LOCATION:' + (D.p || ''), 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).join('\r\n'));
  const rows = [['When', `${when}, ${fmtClock(D.t)}`], ['Where', D.p], ['Parking', D.pk], ['Getting in', D.en], ['Dress code', D.dr]].filter((r) => r[1]);
  return (
    <Shell world={D.w}>
      <div className="poster" style={{ borderColor: w.acc }}><div className="hand">Join us for</div><h2>{w.night}</h2><div className="hand" style={{ marginTop: 10 }}>{w.cheer}</div></div>
      <div className="card">{rows.map(([k, v]) => <div key={k} className="dish"><b>{k}</b><span>{v}</span></div>)}</div>
      <p><a className="btn" href={ics} download="party.ics">Add to calendar</a></p>
      {D.c && <div className="card"><b>Want to chip in?</b><p className="sub" style={{ fontSize: 14 }}>Only if you like. Totally optional.</p>{D.c.startsWith('http') && <a className="btn ghost" href={D.c} target="_blank" rel="noreferrer">Open payment link</a>}</div>}
    </Shell>
  );
}
