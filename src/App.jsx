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

if (typeof window !== 'undefined') window.__jtapGoogle = () => { if (sb) sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + '/' } }); };

const HOME = 'Piece-2qpu';

// Canvas pages are fixed-width artboards (1440 desktop / 390 mobile). Phones get the mobile board,
// everything else the desktop one, scaled down to fit narrower windows.
function Stub({ name }) {
  return (
    <div style={{ minHeight: '70vh', display: 'grid', placeItems: 'center', textAlign: 'center', fontFamily: "'DM Sans',sans-serif", color: '#2A1F1A', padding: 24 }}>
      <div><div style={{ fontFamily: 'Gloock,serif', fontSize: 40 }}>Coming soon</div><p>This page isn't built yet.</p><a href="#/" style={{ color: '#2A1F1A', fontWeight: 600 }}>Back to the start</a></div>
    </div>
  );
}

const LANDING = new Set(['Piece-2qpu', 'HomeGreek', 'HomeDisco', 'HomeCafe', 'HomeGarden', 'HomeWine', 'HomeCoquette']);
const SCALLOP = (/url\('(data:image\/svg[^']*)'\)/.exec(PAGES[HOME].template) || [])[1];
const useSize = () => {
  const [sz, setSz] = useState([window.innerWidth, window.innerHeight]);
  useEffect(() => { const f = () => setSz([window.innerWidth, window.innerHeight]); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  return sz;
};

function DCRoute() {
  const { name: raw } = useParams();
  const [w, vh] = useSize();
  const mobile = w < 900;
  let name = raw || HOME;
  if (mobile && LANDING.has(name)) name = 'HomeM';
  const base = name.endsWith('M') && PAGES[name.slice(0, -1)] ? name.slice(0, -1) : name;
  if (mobile && PAGES[base + 'M']) name = base + 'M';
  else if (!mobile && PAGES[base]) name = base;
  const page = PAGES[name];
  const mob = name.endsWith('M') && name !== 'HomeM' || name === 'HomeM';
  const width = mob ? 390 : 1440;
  const fit = !mobile && LANDING.has(name);
  let scale = mob ? Math.min(w / 390, 1.8) : Math.min(w / 1440, 2.2);
  if (!mob && !page) scale = 1;
  if (fit) scale = Math.max(0.55, Math.min(scale, vh / 840));
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [name]);
  // Pinterest board embeds on the inspiration pages (loaded only where a board is shown)
  useEffect(() => {
    const slots = Array.from(document.querySelectorAll('.pinslot'));
    if (!slots.length) return;
    const go = () => {
      slots.forEach((el) => {
        if (el.firstChild) return;
        const a = document.createElement('a');
        a.setAttribute('data-pin-do', 'embedBoard'); a.setAttribute('data-pin-board-width', el.dataset.w || '1200');
        a.setAttribute('data-pin-scale-height', '360'); a.setAttribute('data-pin-scale-width', '115'); a.href = el.dataset.href;
        el.appendChild(a);
      });
      if (window.PinUtils) window.PinUtils.build();
    };
    if (window.PinUtils) go();
    else { const sc = document.createElement('script'); sc.async = true; sc.src = 'https://assets.pinterest.com/js/pinit.js'; sc.onload = go; document.body.appendChild(sc); }
  }, [name]);
  if (!page) return <Stub name={name} />;
  const board = <div className="dcfade" style={{ width, zoom: scale, flex: 'none' }}><DCPage key={name} page={page} /></div>;
  if (!fit) return <div style={{ width: width * scale, margin: '0 auto', overflowX: 'clip' }}>{board}</div>;
  // landing pages fit the window height; the green header and scalloped edge carry on at the sides
  return (
    <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', minHeight: '100vh', background: '#FBF3E4 radial-gradient(rgba(42,31,26,.14) ' + 1.6 * scale + 'px, transparent ' + 1.7 * scale + 'px) 0 0 / ' + 26 * scale + 'px ' + 26 * scale + 'px' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, zoom: scale }}>
        <div style={{ height: 96, background: '#6F9B2B' }} />
        {SCALLOP && <div style={{ height: 17, marginTop: -3, background: `url('${SCALLOP}') 0 0 repeat-x` }} />}
      </div>
      {board}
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
