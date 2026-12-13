import React from 'react';
import { useNavigate } from 'react-router-dom';
import Shell from './Shell';
import { WORLDS } from '../lib/themes';

export default function Home({ P, update }) {
  const nav = useNavigate();
  const pick = (i) => { update({ world: i, slots: null, ready: {} }); nav('/plan/1'); };
  return (
    <Shell world={P.world} wide>
      <div className="hero"><h1>Just throw a party</h1><p className="hand">Pick a vibe. We did the rest.</p></div>
      <div className="worlds">
        {WORLDS.map((w, i) => (
          <button key={w.id} className="wcard" onClick={() => pick(i)}>
            <div className="sw" style={{ background: w.acc }} />
            <div className="b"><h3>{w.name}</h3><p>{w.cap}</p></div>
          </button>
        ))}
      </div>
    </Shell>
  );
}
