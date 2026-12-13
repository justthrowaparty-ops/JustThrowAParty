import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Shell, { Wave } from './Shell';
import { WORLDS } from '../lib/themes';
import { menuOf } from '../lib/engine';

export default function Loading({ P }) {
  const nav = useNavigate(); const w = WORLDS[P.world]; const [n, setN] = useState(0);
  const steps = [`Writing your invitation, in ${w.night.toLowerCase()} style`, `Choosing ${menuOf(P).length} dishes for ${P.guests} guests`, 'Counting what to buy and pricing the list', 'Putting your to-do in order, slowest dish first', 'Setting the table, in words'];
  useEffect(() => { const t = setInterval(() => setN((x) => x + 1), 800); return () => clearInterval(t); }, []);
  useEffect(() => { if (n > steps.length + 1) nav('/summary', { replace: true }); }, [n]);
  return (
    <Shell world={P.world}>
      <div className="hand" style={{ fontSize: 30, color: w.acc }}>one moment</div>
      <h1 className="t">Cooking up your {w.night.toLowerCase()}</h1><Wave color={w.acc} />
      <p className="sub">We are putting it together from your answers. It takes a few seconds.</p>
      <div className="spin"><i /></div>
      {steps.map((s, i) => <div key={i} className={'ck' + (n > i ? ' on' : '')}><span>{n > i ? '✓' : ''}</span>{s}</div>)}
    </Shell>
  );
}
