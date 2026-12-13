import React, { useEffect, useLayoutEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { Routes, Route, Navigate, useLocation, useParams, useNavigate } from 'react-router-dom';
import { sb } from './lib/supabase';
import { loadRemote } from './lib/data';
import { WORLDS, setWorlds } from './lib/themes';
import { track, setTrackWorld, startTracking } from './lib/track';
import { DCPage } from './dc/runtime';
import PAGES from './dc/pages';
import Admin from './pages/Admin';

const HOME = 'Piece-2qpu';
const useWidth = () => {
  const [w, setW] = useState(window.innerWidth);
  useEffect(() => { const f = () => setW(window.innerWidth); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  return w;
};

// Canvas pages are fixed-width artboards (1440 desktop / 390 mobile). Phones get the mobile board,
// everything else the desktop one, scaled down to fit narrower windows.
function Stub({ name }) {
  return (
    <div style={{ minHeight: '70vh', display: 'grid', placeItems: 'center', textAlign: 'center', fontFamily: "'DM Sans',sans-serif", color: '#2A1F1A', padding: 24 }}>
      <div><div style={{ fontFamily: 'Gloock,serif', fontSize: 40 }}>Coming soon</div><p>This page isn't built yet.</p><a href="#/" style={{ color: '#2A1F1A', fontWeight: 600 }}>Back to the start</a></div>
    </div>
  );
}

function DCRoute() {
  const { name: raw } = useParams();
  const w = useWidth();
  const mobile = w < 900;
  let name = raw || HOME;
  const base = name.endsWith('M') && PAGES[name.slice(0, -1)] ? name.slice(0, -1) : name;
  if (mobile && PAGES[base + 'M']) name = base + 'M';
  else if (!mobile && PAGES[base]) name = base;
  const page = PAGES[name];
  const art = name.endsWith('M') || (mobile && !PAGES[base]) ? 390 : 1440;
  const scale = mobile ? Math.min(w / 390, 1.8) : Math.min(w / 1440, 2.2);
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [name]);
  if (!page) return <Stub name={name} />;
  const width = (name.endsWith('M') ? 390 : 1440);
  return (
    <div style={{ width: width * scale, margin: '0 auto', overflowX: 'clip' }}>
      <div className="dcfade" style={{ width, zoom: scale }}><DCPage key={name} page={page} /></div>
    </div>
  );
}

let started = false;
export default function App() {
  const [, bump] = useState(0);
  const loc = useLocation();
  const nav = useNavigate();
  // smooth cross-fade between pages (and between vibes) where the browser supports it
  useEffect(() => {
    const f = (e) => {
      const a = e.target.closest && e.target.closest('a[href^="#/"]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return;
      e.preventDefault();
      const to = a.getAttribute('href').slice(1);
      const go = () => flushSync(() => nav(to));
      if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(go); else go();
    };
    document.addEventListener('click', f);
    return () => document.removeEventListener('click', f);
  }, [nav]);
  useEffect(() => { if (!started) { started = true; startTracking(); } loadRemote(sb, setWorlds).then((ok) => ok && bump((x) => x + 1)); }, []);
  useEffect(() => {
    if (loc.pathname.startsWith('/admin')) return;
    try { const P = JSON.parse(localStorage.getItem('jtap2') || '{}'); setTrackWorld(WORLDS[P.world || 0]?.id); } catch (e) {}
    track('page_view');
  }, [loc.pathname]);
  return (
    <Routes>
      <Route path="/" element={<DCRoute />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="/:name" element={<DCRoute />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
