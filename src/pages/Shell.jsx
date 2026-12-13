import React from 'react';
import { Link } from 'react-router-dom';
import { WORLDS, bgCss } from '../lib/themes';

export const Wave = ({ color }) => (
  <svg className="wave" width="150" height="12" viewBox="0 0 150 12" aria-hidden="true"><path d="M2 6 Q11 -2 20 6 T38 6 T56 6 T74 6 T92 6 T110 6 T128 6 T146 6" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" /></svg>
);
export const Progress = ({ cur, total = 4, labels }) => (
  <>
    <div className="prog" aria-hidden="true">{Array.from({ length: total }).map((_, i) => <i key={i} className={i < cur ? 'on' : ''} />)}</div>
    <div className="step">Step {cur} of {total} · {labels[cur - 1]}</div>
  </>
);
export default function Shell({ world = 0, wide, children }) {
  const w = WORLDS[world] || WORLDS[0];
  return (
    <div style={{ ...bgCss(w), '--acc': w.acc, minHeight: '100vh' }}>
      <header className="hdr"><Link to="/" className="logo"><small>just throw a</small>party</Link><Link to="/" className="link" style={{ color: '#FBF3E4' }}>Start over</Link></header>
      <div className="scal" />
      <div className="page"><div className={'wrap' + (wide ? ' wide' : '')}>{children}</div></div>
    </div>
  );
}
