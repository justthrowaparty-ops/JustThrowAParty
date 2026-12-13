import React from 'react';
import { useNavigate } from 'react-router-dom';
import Shell from './Shell';
import { WORLDS } from '../lib/themes';
import { BY_WORLD } from '../lib/data';
import { track } from '../lib/track';

export default function Home({ P, update }) {
  const nav = useNavigate();
  const pick = (i) => { track('world_picked', WORLDS[i].id); update({ world: i, slots: null, ready: {} }); nav('/plan/1'); };
  return (
    <Shell world={P.world} wide>
      <div className="hero"><h1>Just throw a party</h1><p className="hand">Pick a vibe. We did the rest.</p></div>
      <div className="worlds">
        {WORLDS.map((w, i) => (
          <button key={w.id} className="wcard" data-track={"world:" + w.id} disabled={!(BY_WORLD[w.id] || []).length} style={!(BY_WORLD[w.id] || []).length ? { opacity: .55, cursor: "default" } : null} onClick={() => pick(i)}>
            <div className="sw" style={{ background: w.acc }} />
            <div className="b"><h3>{w.name}</h3><p>{(BY_WORLD[w.id] || []).length ? w.cap : 'Menu coming soon'}</p></div>
          </button>
        ))}
      </div>
    </Shell>
  );
}
