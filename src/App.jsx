import React, { useEffect, useLayoutEffect, useState } from 'react';
import { toBlob } from 'html-to-image';
import { flushSync } from 'react-dom';
import { Routes, Route, Navigate, useLocation, useParams, useNavigate } from 'react-router-dom';
import { sb } from './lib/supabase';
import { track, setTrackWorld, startTracking } from './lib/track';
import { DCPage } from './dc/runtime';
import PAGES from './dc/pages';
import Admin from './pages/Admin';
import { contentReady, contentVersion, onContent, refreshSoon, WORLD_ORDER } from './lib/content';
import CalPop from './CalPop';
import { startInvites } from './invites';

// ---- sign-in state shared with the canvas pages (they read it through window.__jtapGlobals) ----
const AUTH = { user: null, rows: null, ready: false, admin: false };
const fmtDay = (iso) => { try { return new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { return ''; } };
const userName = (u) => { const n = (u && (u.user_metadata?.full_name || u.user_metadata?.name)) || (u && u.email ? u.email.split('@')[0] : ''); return (n || '').split(' ')[0]; };
let afterAuth = () => {};
const loadPlan = (plan, patch) => { try { localStorage.setItem('jtap2', JSON.stringify({ ...(plan || {}), ...(patch || {}), t: Date.now() })); } catch (e) {} };
if (typeof window !== 'undefined') {
  window.__jtapGoogle = () => { if (!sb) return; try { sessionStorage.setItem('jtap_go', '1'); } catch (e) {} sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + '/' } }); };
  window.__jtapSaveParty = async (P) => {
    if (!sb || !AUTH.user || !P || !P.pid) return;
    await sb.from('parties').upsert({ user_id: AUTH.user.id, plan_id: P.pid, world: P.world || 0, party_date: P.date || null, place: P.place || '', guests: P.guests || 0, plan: P }, { onConflict: 'user_id,plan_id' });
  };
  window.__jtapGlobals = () => {
    let hint = null; try { hint = JSON.parse(localStorage.getItem('jtap_u') || 'null'); } catch (e) {}
    const showHint = !AUTH.ready && !!hint;
    const name = AUTH.user ? userName(AUTH.user) : showHint ? hint.n : '';
    const today = new Date().toISOString().slice(0, 10);
    const rows = AUTH.rows || [];
    const cards = rows.map((r) => {
      const past = r.party_date && r.party_date < today;
      return {
        kicker: past ? 'last time' : 'coming up',
        title: window.__jtapC.names[r.world] || window.__jtapC.names[0],
        meta: [fmtDay(r.party_date), r.guests ? r.guests + ' guests' : '', r.place].filter(Boolean).join(' · '),
        openHref: past ? '#/HomeAfter' : '#/HomeStep6', openLabel: past ? 'See how it went' : 'Open my plan',
        open: () => loadPlan(r.plan),
        again: () => loadPlan(r.plan, { date: undefined, pid: undefined, t: Date.now() }),
      };
    });
    return { uIn: !!AUTH.user || showHint, uName: name, uInit: (name[0] || '').toUpperCase(), parties: cards, noParties: !!AUTH.user && AUTH.rows !== null && !cards.length, logout: () => { if (sb) sb.auth.signOut(); } };
  };
}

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

const LANDING = new Set(['Piece-2qpu', 'HomeGreek', 'HomeDisco', 'HomeCafe', 'HomeGarden', 'HomeWine', 'HomeCoquette', 'Login', 'Signup']);
const SCALLOP = (/url\('(data:image\/svg[^']*)'\)/.exec(PAGES[HOME].template) || [])[1];
const useSize = () => {
  const [sz, setSz] = useState([window.innerWidth, window.innerHeight]);
  useEffect(() => { const f = () => setSz([window.innerWidth, window.innerHeight]); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  return sz;
};

function DCRoute() {
  // a change in the admin redraws the open page
  const [ver, setVer] = useState(contentVersion());
  useEffect(() => { setVer(contentVersion()); return onContent(() => setVer(contentVersion())); }, []);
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
  const fit = !mobile && !mob;
  let scale = mob ? Math.min(w / 390, 1.8) : Math.min(w / 1440, 2.2);
  if (!mob && !page) scale = 1;
  if (fit) scale = Math.max(0.55, Math.min(w / 1440, vh / 840)); // every desktop page uses the home page's size
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [name]);
  // bunting strands are cut at the edge of the board on wide screens: keep repeating them out to the screen edge
  const [bunts, setBunts] = useState([]);
  useEffect(() => {
    setBunts([]);
    if (!fit) return;
    const scan = () => {
      const out = [];
      const bd = document.querySelector('.dcfade'); if (!bd) return;
      const br = bd.getBoundingClientRect();
      bd.querySelectorAll('img').forEach((im) => {
        const s = im.style; if (parseFloat(s.width) !== 1358 || parseFloat(s.height) !== 440) return;
        const r = im.getBoundingClientRect();
        out.push({ src: im.getAttribute('src'), left: (r.left - br.left) / scale, top: (r.top - br.top) / scale, mirror: /scaleX\(-1\)/.test(s.transform) });
      });
      setBunts(out);
    };
    const t = setTimeout(scan, 250), t2 = setTimeout(scan, 900);
    return () => { clearTimeout(t); clearTimeout(t2); };
  }, [name, fit, ver]);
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
      // Pinterest swaps the link for the board; a section it does not know stays a bare link, so it is left out
      const t = setTimeout(() => { const secs = slots.map((el) => [el.closest('[data-pinsec]'), !!el.querySelector('a[data-pin-do]')]); if (secs.some((x) => !x[1])) secs.forEach(([d, bare]) => { if (d && bare) d.style.display = 'none'; }); }, 7000);
      stop = () => clearTimeout(t);
    };
    let stop = () => {};
    if (window.PinUtils) go();
    else { const sc = document.createElement('script'); sc.async = true; sc.src = 'https://assets.pinterest.com/js/pinit.js'; sc.onload = go; document.body.appendChild(sc); }
    return () => stop();
  }, [name, ver]);
  if (!page) return <Stub name={name} />;
  const board = <div className="dcfade" style={{ width, zoom: scale, flex: 'none', position: 'relative', zIndex: 3 }}><DCPage key={name + ver} page={page} /></div>;
  if (!fit) return <div style={{ width: width * scale, margin: '0 auto', overflowX: 'clip' }}>{board}</div>;
  // landing pages fit the window height; the green header and scalloped edge carry on at the sides
  const foot = /bottom:0;height:44px;background:#6F9B2B/.test(page.template || '');
  const dots = '#FBF3E4 radial-gradient(rgba(42,31,26,.14) ' + 1.6 * scale + 'px, transparent ' + 1.7 * scale + 'px) 0 0 / ' + 26 * scale + 'px ' + 26 * scale + 'px';
  return (
    <div style={{ minHeight: '100vh', background: dots, overflowX: 'clip' }} className="dcwide">
      <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, zoom: scale, zIndex: 2 }}>
          <div style={{ height: 96, background: '#6F9B2B' }} />
          {SCALLOP && <div style={{ height: 17, marginTop: -3, background: `url('${SCALLOP}') ${Math.round(((w / scale - 1440) / 2) * 100) / 100}px 0 repeat-x` }} />}
        </div>
        {foot && (
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, zoom: scale }}>
            {SCALLOP && <div style={{ height: 17, marginBottom: -3, background: `url('${SCALLOP}') 0 0 repeat-x`, transform: 'scaleY(-1)' }} />}
            <div style={{ height: 44, background: '#6F9B2B' }} />
          </div>
        )}
        {bunts.length > 0 && (
          <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 600, zoom: scale, zIndex: 1, display: 'flex', pointerEvents: 'none', overflow: 'hidden' }}>
            <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
              {bunts.filter((b) => b.mirror).flatMap((b) => [0, 1, 2, 3, 4, 5].map((k) => <img key={b.src + b.left + k} src={b.src} alt="" style={{ position: 'absolute', left: `calc(100% + ${b.left - 568 * k}px)`, top: b.top + 52 * k, width: 1358, height: 440, transform: 'scaleX(-1)' }} />))}
            </div>
            <div style={{ width: 1440, flex: 'none' }} />
            <div style={{ flex: 1 }} />
          </div>
        )}
        {board}
      </div>
    </div>
  );
}

let started = false;

// card -> image: share sheet on phones, clipboard + WhatsApp on desktop, else a download
const cardBlob = (id) => { const el = document.getElementById(id); if (!el) return Promise.reject(new Error('no card')); return toBlob(el, { pixelRatio: el.offsetWidth > 600 ? 2 : 3, cacheBust: true }); };
const saveBlob = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); };
window.__jtapImg = {
  download: async (id, name) => { try { saveBlob(await cardBlob(id), name); return 'saved'; } catch (e) { return 'failed'; } },
  // phones only allow the share sheet right after a tap, so the picture is made ahead of time
  prepare: (id, name) => {
    const el = document.getElementById(id); if (!el) return;
    const html = el.outerHTML; const c = window.__jtapImg._c;
    if (c && c.id === id && c.html === html) return;
    cardBlob(id).then((blob) => { const now = document.getElementById(id); if (now && now.outerHTML === html) window.__jtapImg._c = { id, html, blob, file: new File([blob], name, { type: 'image/png' }) }; }).catch(() => {});
  },
  share: (id, name) => {
    const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    const el = document.getElementById(id); const c = window.__jtapImg._c;
    const fresh = el && c && c.id === id && c.html === el.outerHTML;
    if (mobile && fresh && navigator.canShare && navigator.canShare({ files: [c.file] })) {
      // called straight from the tap, no waiting
      return navigator.share({ files: [c.file] }).then(() => ({ r: 'shared' }), (e) => (e && e.name === 'AbortError' ? { r: 'cancel' } : { r: 'desktop', copied: false, url: URL.createObjectURL(c.blob), mobile: true }));
    }
    return (async () => {
      const pr = fresh ? Promise.resolve(c.blob) : cardBlob(id);
      let copied = false, copyP = null;
      if (!mobile) { try { copyP = navigator.clipboard.write([new ClipboardItem({ 'image/png': pr })]).then(() => { copied = true; }, () => {}); } catch (e) {} }
      let blob; try { blob = await pr; } catch (e) { return { r: 'failed' }; }
      if (mobile) {
        const file = new File([blob], name, { type: 'image/png' });
        try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return { r: 'shared' }; } } catch (e) { if (e && e.name === 'AbortError') return { r: 'cancel' }; }
      }
      if (copyP) await copyP;
      return { r: 'desktop', copied, url: URL.createObjectURL(blob), mobile };
    })();
  },
};

export default function App() {
  const [, bump] = useState(0);
  const loc = useLocation();
  const nav = useNavigate();
  const [menu, setMenu] = useState(null);
  // clicking the signed-in name opens a small menu with Log out
  useEffect(() => {
    const f = (e) => {
      const a = e.target.closest && e.target.closest('[data-userpill]');
      if (!a) { if (!(e.target.closest && e.target.closest('[data-usermenu]'))) setMenu(null); return; }
      e.preventDefault(); e.stopPropagation();
      const r = a.getBoundingClientRect();
      setMenu((m) => (m ? null : { right: Math.max(8, window.innerWidth - r.right), top: r.bottom + 10 }));
    };
    const k = (e) => { if (e.key === 'Escape') setMenu(null); };
    document.addEventListener('click', f, true); document.addEventListener('keydown', k);
    return () => { document.removeEventListener('click', f, true); document.removeEventListener('keydown', k); };
  }, []);
  useEffect(() => { setMenu(null); }, [loc.pathname]);
  // On a phone every world link opens the one mobile landing page: scroll to that world's card
  useEffect(() => {
    const ids = Object.fromEntries(['Piece-2qpu', 'HomeGreek', 'HomeDisco', 'HomeCafe', 'HomeGarden', 'HomeWine', 'HomeCoquette'].map((h, i) => [h, 'vibe-' + i]));
    const id = ids[loc.pathname.replace(/^\//, '')];
    if (!id || window.innerWidth >= 900) return undefined;
    let n = 0;
    const iv = setInterval(() => { const el = document.getElementById(id); if (el) { for (let p = el.parentElement; p; p = p.parentElement) { if (p.scrollTop) p.scrollTop = 0; if (p.scrollLeft) p.scrollLeft = 0; } window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + window.scrollY - 12)); clearInterval(iv); } else if (++n > 20) clearInterval(iv); }, 150);
    return () => clearInterval(iv);
  }, [loc.pathname]);
  useEffect(() => { if (!/HomeStep6/.test(loc.pathname + location.hash)) return undefined; const run = () => { try { window.__jtapImg.prepare('invCard', 'invitation.png'); } catch (e) {} }; const t0 = setTimeout(run, 2000); const iv = setInterval(run, 4000); return () => { clearTimeout(t0); clearInterval(iv); }; }, [loc.pathname, loc.key]);
  useEffect(() => { const on = () => { try { if (/HomeStep6/.test(location.hash)) sessionStorage.setItem('jtap_y6', String(window.scrollY)); } catch (e) {} }; window.addEventListener('scroll', on, { passive: true }); return () => window.removeEventListener('scroll', on); }, []);
  // a change started from the finished plan brings you straight back to it
  const prevPath = React.useRef('');
  useEffect(() => {
    const p = loc.pathname.replace(/M$/, ''), q = prevPath.current.replace(/M$/, '');
    const EDIT = ['/HomeStart', '/HomeFood', '/HomeStep3', '/HomeStep4'];
    try { if (q === '/HomeStep6' && EDIT.includes(p)) sessionStorage.setItem('jtap_edit', '1'); else if (!EDIT.includes(p)) sessionStorage.removeItem('jtap_edit'); } catch (e) {}
    try {
      if (p === '/HomeStep6' && EDIT.includes(q)) { const y = +(sessionStorage.getItem('jtap_y6') || 0); [200, 600, 1200].forEach((ms) => setTimeout(() => { if (/HomeStep6/.test(location.hash)) window.scrollTo(0, y); }, ms)); }
      else if (p !== '/HomeStep6' && !EDIT.includes(p)) { sessionStorage.removeItem('jtap_y6'); sessionStorage.removeItem('jtap_tab6'); }
    } catch (e) {}
    prevPath.current = loc.pathname;
  }, [loc.pathname]);
  useEffect(() => { startInvites(); }, []);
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
  useEffect(() => {
    if (!sb) return;
    const refresh = async (session) => {
      AUTH.user = session ? session.user : null;
      if (AUTH.user) {
        try {
          const P = JSON.parse(localStorage.getItem('jtap2') || '{}');
          if (P.pid && window.__jtapSaveParty) await window.__jtapSaveParty(P);
        } catch (e) {}
        const { data } = await sb.from('parties').select('*').order('party_date', { ascending: true });
        const today = new Date().toISOString().slice(0, 10);
        const rows = data || [];
        AUTH.rows = [...rows.filter((r) => !r.party_date || r.party_date >= today), ...rows.filter((r) => r.party_date && r.party_date < today).reverse()];
        try { const a = await sb.rpc('is_admin'); AUTH.admin = !!a.data; } catch (e) { AUTH.admin = false; }
      } else { AUTH.rows = null; AUTH.admin = false; }
      try { if (AUTH.user) localStorage.setItem('jtap_u', JSON.stringify({ n: userName(AUTH.user) })); else localStorage.removeItem('jtap_u'); } catch (e) {}
      AUTH.ready = true;
      bump((x) => x + 1);
    };
    AUTH.reload = async () => { const { data } = await sb.auth.getSession(); await refresh(data.session); };
    sb.auth.getSession().then(({ data }) => refresh(data.session));
    const { data: sub } = sb.auth.onAuthStateChange((ev, session) => {
      refresh(session);
      if (ev === 'SIGNED_IN') { try { if (sessionStorage.getItem('jtap_go')) { sessionStorage.removeItem('jtap_go'); nav('/MyParties'); } } catch (e) {} }
      if (ev === 'SIGNED_OUT') nav('/');
    });
    return () => sub.subscription.unsubscribe();
  }, []);
  useEffect(() => { if (loc.pathname === '/MyParties' && AUTH.ready && AUTH.reload) AUTH.reload(); }, [loc.pathname]);
  useEffect(() => { if (AUTH.ready && !AUTH.user && loc.pathname === '/MyParties') nav('/Login', { replace: true }); }, [loc.pathname, AUTH.ready, AUTH.user]);
  useEffect(() => { if (AUTH.user && (loc.pathname === '/Login' || loc.pathname === '/Signup')) nav('/MyParties', { replace: true }); }, [loc.pathname, AUTH.user]);
  useEffect(() => { if (!started) { started = true; startTracking(); } }, []);
  useEffect(() => { refreshSoon(); }, [loc.pathname]);
  useEffect(() => {
    if (loc.pathname.startsWith('/admin')) return;
    try { const P = JSON.parse(localStorage.getItem('jtap2') || '{}'); setTrackWorld(WORLD_ORDER[P.world || 0]); } catch (e) {}
    track('page_view');
  }, [loc.pathname]);
  // the pages read the table (dishes, colours, pictures) when they open, so they wait for it, but never longer than 2 seconds
  const [cReady, setCReady] = useState(false);
  useEffect(() => { let done = false; const go = () => { if (!done) { done = true; setCReady(true); } }; contentReady.then(go, go); const t = setTimeout(go, 2000); return () => clearTimeout(t); }, []);
  const itm = { display: 'block', width: '100%', textAlign: 'left', padding: '10px 14px', border: 0, background: 'transparent', font: "600 16px 'DM Sans',sans-serif", color: '#2A1F1A', cursor: 'pointer', textDecoration: 'none', borderRadius: 10, boxSizing: 'border-box' };
  return (
    <>
      {!cReady && !loc.pathname.startsWith('/admin') ? <div style={{ minHeight: '100vh', background: '#FBF3E4' }} /> : <Routes>
        <Route path="/" element={<DCRoute />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/:name" element={<DCRoute />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>}
      <CalPop />
      {menu && AUTH.user && (
        <div data-usermenu="1" style={{ position: 'fixed', right: menu.right, top: menu.top, zIndex: 1000, background: '#FBF3E4', border: '2px solid #2A1F1A', borderRadius: 16, boxShadow: '4px 4px 0 #2A1F1A', padding: 6, minWidth: 190 }}>
          <a href="#/MyParties" style={itm}>My parties</a>
          {AUTH.admin && <a href="#/admin" style={itm}>Admin &amp; statistics</a>}
          <button style={itm} onClick={() => { setMenu(null); if (sb) sb.auth.signOut(); }}>Log out</button>
        </div>
      )}
    </>
  );
}
