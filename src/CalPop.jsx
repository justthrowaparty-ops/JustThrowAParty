import React, { useEffect, useRef, useState } from 'react';

// A friendly calendar that replaces the browser's own date picker (input[type=date]) on every page.
const MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DN = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const iso = (y, m, d) => y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
const INK = '#2A1F1A', CREAM = '#FBF3E4', YEL = '#F3D057', RED = '#B3202A';

export default function CalPop() {
  const [st, setSt] = useState(null); // { input, top, left, y, m }
  const ref = useRef(null);

  useEffect(() => {
    const f = (e) => {
      const inp = e.target && e.target.closest && e.target.closest('input[type="date"]');
      if (inp) {
        e.preventDefault(); e.stopPropagation();
        if (st && st.input === inp) { setSt(null); return; }
        const box = (inp.parentElement || inp).getBoundingClientRect();
        const v = inp.value ? new Date(inp.value + 'T12:00:00') : new Date();
        const W = 280, H = 320;
        let left = Math.min(Math.max(8, box.left), window.innerWidth - W - 8);
        let top = box.bottom + 8; if (top + H > window.innerHeight - 8) top = Math.max(8, box.top - H - 8);
        setSt({ input: inp, top, left, y: v.getFullYear(), m: v.getMonth() });
        return;
      }
      if (ref.current && ref.current.contains(e.target)) return;
      setSt(null);
    };
    const k = (e) => { if (e.key === 'Escape') setSt(null); };
    document.addEventListener('click', f, true); document.addEventListener('keydown', k);
    return () => { document.removeEventListener('click', f, true); document.removeEventListener('keydown', k); };
  }, [st]);
  useEffect(() => { const c = () => setSt(null); window.addEventListener('hashchange', c); return () => window.removeEventListener('hashchange', c); }, []);

  if (!st) return null;
  const { input, y, m } = st;
  const min = input.min || '', cur = input.value || '';
  const today = new Date(); const tIso = iso(today.getFullYear(), today.getMonth(), today.getDate());
  const first = new Date(y, m, 1).getDay(), dim = new Date(y, m + 1, 0).getDate();
  const cells = []; for (let i = 0; i < first; i++) cells.push(null); for (let d = 1; d <= dim; d++) cells.push(d);
  const go = (n) => { const d = new Date(y, m + n, 1); setSt({ ...st, y: d.getFullYear(), m: d.getMonth() }); };
  const pick = (d) => {
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    set.call(input, iso(y, m, d)); input.dispatchEvent(new Event('input', { bubbles: true }));
    setSt(null);
  };
  const nb = { width: 32, height: 32, borderRadius: '50%', border: '2px solid ' + INK, background: CREAM, boxShadow: '2px 2px 0 ' + INK, cursor: 'pointer', font: "600 16px 'DM Sans',sans-serif", color: INK, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: 0 };
  return (
    <div ref={ref} style={{ position: 'fixed', top: st.top, left: st.left, width: 280, zIndex: 2000, background: CREAM, border: '2px solid ' + INK, borderRadius: 24, boxShadow: '5px 5px 0 ' + INK, padding: 14, boxSizing: 'border-box', fontFamily: "'DM Sans',sans-serif", color: INK }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <button style={nb} onClick={() => go(-1)} aria-label="Previous month">‹</button>
        <div style={{ fontFamily: "'Gloock',serif", fontSize: 19 }}>{MN[m]} {y}</div>
        <button style={nb} onClick={() => go(1)} aria-label="Next month">›</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 4, textAlign: 'center' }}>
        {DN.map((d, i) => <div key={'h' + i} style={{ fontSize: 11.5, fontWeight: 600, opacity: 0.55, padding: '2px 0' }}>{d}</div>)}
        {cells.map((d, i) => {
          if (!d) return <div key={i} />;
          const id = iso(y, m, d), off = min && id < min, sel = id === cur, isT = id === tIso;
          return (
            <button key={i} disabled={off} onClick={() => pick(d)} style={{ height: 32, borderRadius: '50%', border: sel ? '2px solid ' + INK : isT ? '2px solid ' + RED : '2px solid transparent', background: sel ? YEL : 'transparent', font: "500 13.5px 'DM Sans',sans-serif", color: INK, opacity: off ? 0.25 : 1, cursor: off ? 'default' : 'pointer', padding: 0, boxShadow: sel ? '2px 2px 0 ' + INK : 'none' }}>{d}</button>
          );
        })}
      </div>
    </div>
  );
}
