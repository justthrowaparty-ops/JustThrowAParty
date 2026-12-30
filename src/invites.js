// Invitation text: your edits stay on every design and when you come back; English / Hebrew switch; host name from the account.
const JC = () => window.__jtapC; // names and short lines per world come from the admin
const HE_RE = /[֐-׿]/;
const getP = () => { try { return JSON.parse(localStorage.getItem('jtap2') || '{}'); } catch (e) { return {}; } };
const setP = (patch) => { try { const s = getP(); Object.assign(s, patch); s.t = Date.now(); localStorage.setItem('jtap2', JSON.stringify(s)); } catch (e) {} };
const userName = () => { try { return (window.__jtapGlobals && window.__jtapGlobals().uName) || ''; } catch (e) { return ''; } };

const roleEls = () => Array.from(document.querySelectorAll('[contenteditable="true"][data-r]'));
const lang = () => (getP().invLang === 'he' ? 'he' : 'en');

function defaultText(role, el, P, lg) {
  const name = userName();
  const orig = el.dataset.orig || '';
  const nl = /\n/.test(orig);
  if (lg === 'he') {
    if (role === 0) return 'מוזמנים ל';
    if (role === 1) return JC().namesHe[P.world || 0];
    if (role === 3) return JC().tagsHe[P.world || 0];
    return 'מארח/ת:' + (nl ? '\n' : ' ') + (name || 'השם שלך');
  }
  if (role === 2) return 'Hosted by' + (nl ? '\n' : ' ') + (name || 'your name');
  return orig;
}

// Hebrew text gets a Hebrew font; anything else goes back to the design's own look
const LOOK = ['fontFamily', 'fontStyle', 'letterSpacing', 'textTransform', 'fontWeight'];
const OWN = new WeakMap();
function hebrewLook(el, he) {
  if (!OWN.has(el)) OWN.set(el, Object.fromEntries(LOOK.map((k) => [k, el.style[k]])));
  const own = OWN.get(el);
  el.style.fontFamily = he ? "'Frank Ruhl Libre','Heebo',serif" : own.fontFamily;
  el.style.fontStyle = he ? 'normal' : own.fontStyle;
  el.style.letterSpacing = he ? 'normal' : own.letterSpacing;
  el.style.textTransform = he ? 'none' : own.textTransform;
}
function style(el, text) {
  const he = HE_RE.test(text);
  hebrewLook(el, he);
  el.style.direction = he ? 'rtl' : '';
  el.style.fontWeight = he ? '500' : OWN.get(el).fontWeight;
}

// designs where the first word of the name has its own look (data-first): it sits in its own block, the text itself does not change
function firstWord(el) {
  const st = el.dataset.first; const gen = el.querySelector(':scope > .gen'); if (!st || !gen) return;
  const text = gen.textContent.replace(/\u00a0/g, ' ').replace(/^\s+/, ''); const m = text.match(/^\S+\s?/); const w = m ? m[0] : ''; // with the space after it, so typing next to it never glues two words
  const cur = gen.querySelector(':scope > .w1');
  if (cur ? cur.textContent.replace(/\u00a0/g, ' ') === w && gen.children.length === 1 && gen.firstChild === cur : !w) return;
  const sel = window.getSelection(); let at = -1;
  if (sel && sel.rangeCount && gen.contains(sel.anchorNode)) { const r = document.createRange(); r.setStart(gen, 0); r.setEnd(sel.anchorNode, sel.anchorOffset); at = r.toString().length; }
  gen.textContent = '';
  if (w) { const s = document.createElement('span'); s.className = 'w1'; s.style.cssText = st; s.textContent = w; gen.appendChild(s); }
  if (text.length > w.length) gen.appendChild(document.createTextNode(text.slice(w.length)));
  if (at < 0) return;
  const tw = document.createTreeWalker(gen, NodeFilter.SHOW_TEXT); let n; let last = null;
  while ((n = tw.nextNode())) { last = n; if (at <= n.length) break; at -= n.length; }
  if (last) sel.collapse(last, Math.min(at, last.length));
}

function fit(el) {
  const p = el.parentElement; if (!p) return;
  const fs0 = parseFloat(el.dataset.fs0 || getComputedStyle(el).fontSize);
  let fs = fs0; el.style.fontSize = fs + 'px';
  const h0 = parseFloat(el.dataset.h0 || el.offsetHeight);
  const hmax = +el.dataset.maxh || Math.max(h0 * 1.6, fs0 * 1.3);
  const w1 = el.querySelector('.w1');
  const below = Array.from(p.children).filter((c) => c !== el && c.offsetHeight > 0 && (c.textContent || '').trim() && c.offsetTop > el.offsetTop + 20).map((c) => c.offsetTop);
  const limit = Math.min(below.length ? Math.min(...below) : 1e9, p.clientHeight) - 4;
  let n = 0;
  while ((el.offsetHeight > hmax || (w1 && w1.scrollWidth > w1.clientWidth + 1) || el.offsetTop + el.offsetHeight > limit) && fs > fs0 * 0.4 && n++ < 40) { fs *= 0.94; el.style.fontSize = fs + 'px'; }
}

// plain lines on the card (date, place) that are wider than the card: shrink them, then let them wrap
function fitLines(card) {
  Array.from(card.children).forEach((c) => {
    if (c.getAttribute('contenteditable') || !c.textContent.trim() || c.querySelector('img,svg,div,br') || c.tagName === 'IMG' || /\n/.test(c.textContent)) return;
    const wide = () => { const r = document.createRange(); r.selectNodeContents(c); return r.getBoundingClientRect().width > c.getBoundingClientRect().width - 8; };
    if (!wide()) return;
    if (c.dataset.fitO == null) c.dataset.fitO = JSON.stringify([c.style.fontSize, c.style.whiteSpace]);
    const fs0 = parseFloat(getComputedStyle(c).fontSize); let fs = fs0;
    let n = 0; while (wide() && fs > fs0 * 0.72 && n++ < 20) { fs *= 0.95; c.style.fontSize = fs + 'px'; }
    if (wide()) c.style.whiteSpace = 'normal';
  });
}
function unfitLines(card) {
  Array.from(card.children).forEach((c) => { if (c.dataset.fitO != null) { const [f, w] = JSON.parse(c.dataset.fitO); c.style.fontSize = f; c.style.whiteSpace = w; delete c.dataset.fitO; } });
}

function applyEl(el, role, force) {
  const P = getP(); const lg = lang();
  const custom = (P.inv && P.inv[lg] && P.inv[lg][role]);
  const text = custom != null ? custom : defaultText(role, el, P, lg);
  let gen = el.querySelector(':scope > .gen');
  if (!gen) { el.textContent = ''; gen = document.createElement('span'); gen.className = 'gen'; gen.style.textDecorationColor = 'currentColor'; el.appendChild(gen); } // typing over everything can drop the span
  if (gen && (force || gen.textContent !== text)) gen.textContent = text;
  if (el.dataset.first) firstWord(el);
  style(el, text);
  fit(el);
}

const MON = { january: 'ינואר', february: 'פברואר', march: 'מרץ', april: 'אפריל', may: 'מאי', june: 'יוני', july: 'יולי', august: 'אוגוסט', september: 'ספטמבר', october: 'אוקטובר', november: 'נובמבר', december: 'דצמבר', jan: 'ינו׳', feb: 'פבר׳', mar: 'מרץ', apr: 'אפר׳', jun: 'יוני', jul: 'יולי', aug: 'אוג׳', sep: 'ספט׳', oct: 'אוק׳', nov: 'נוב׳', dec: 'דצמ׳' };
const DAY = { monday: 'יום שני', tuesday: 'יום שלישי', wednesday: 'יום רביעי', thursday: 'יום חמישי', friday: 'יום שישי', saturday: 'שבת', sunday: 'יום ראשון', mon: 'שני', tue: 'שלישי', wed: 'רביעי', thu: 'חמישי', fri: 'שישי', sat: 'שבת', sun: 'ראשון' };
const heText = (t) => t.replace(/^from (?=\d)/, 'מ-')
  .replace(/(\d{1,2}):(\d{2})\s*(am|pm)/gi, (m, h, mi, ap) => { let H = parseInt(h, 10) % 12; if (/pm/i.test(ap)) H += 12; return String(H).padStart(2, '0') + ':' + mi; })
  .replace(/\b(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|oct|nov|dec)\b/gi, (m) => MON[m.toLowerCase()])
  .replace(/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|mon|tue|wed|thu|fri|sat|sun)\b/gi, (m) => DAY[m.toLowerCase()]);
const ORIGT = new WeakMap();
// the date / time / place lines on the card follow the language too
function localize(card, lg) {
  card.querySelectorAll('.invrows').forEach((r) => { r.style.direction = lg === 'he' ? 'rtl' : ''; });
  card.querySelectorAll('[data-he]').forEach((l) => { if (!l.dataset.en) l.dataset.en = l.textContent; l.textContent = lg === 'he' ? l.dataset.he : l.dataset.en; });
  const w = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
  const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
  nodes.forEach((n) => {
    if (n.parentElement && n.parentElement.closest('[contenteditable="true"]')) return;
    if (!ORIGT.has(n)) { if (!/\d/.test(n.nodeValue) && !/(january|february|march|april|may|june|july|august|september|october|november|december)/i.test(n.nodeValue)) return; ORIGT.set(n, n.nodeValue); }
    const o = ORIGT.get(n); const t = lg === 'he' ? heText(o) : o;
    if (n.nodeValue !== t) n.nodeValue = t;
    const el = n.parentElement; if (!el) return;
    const he = HE_RE.test(t);
    hebrewLook(el, he);
  });
}

function paintToggle() {
  const lg = lang();
  document.querySelectorAll('[data-invlang]').forEach((b) => {
    const on = b.getAttribute('data-invlang') === lg;
    b.style.background = on ? '#F3D057' : 'transparent';
    b.style.fontWeight = on ? '700' : '500';
  });
}

function init() {
  const els = roleEls();
  els.forEach((el) => {
    if (el.dataset.inv) return;
    el.dataset.inv = '1';
    const gen = el.querySelector(':scope > .gen');
    el.dataset.orig = gen ? gen.textContent : '';
    el.dataset.role = el.dataset.r;
    el.dataset.fs0 = parseFloat(getComputedStyle(el).fontSize);
    el.dataset.h0 = el.offsetHeight;
    applyEl(el, +el.dataset.r, false);
    if (el.parentElement && !el.parentElement.dataset.lines) { el.parentElement.dataset.lines = '1'; localize(el.parentElement, lang()); fitLines(el.parentElement); }
  });
  // the finished card on the plan page: its date line follows the language too
  if (lang() === 'he') document.querySelectorAll('#invCard,#invCardView').forEach((c) => localize(c, 'he'));
  paintToggle();
}

export function startInvites() {
  let raf = 0;
  const mo = new MutationObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(init); });
  mo.observe(document.body, { childList: true, subtree: true });
  // innerText follows text-transform, so read it without the capitals of the design
  const typed = (el) => { const tt = el.style.textTransform; el.style.textTransform = 'none'; const v = el.dataset.first ? el.textContent.replace(/\s+/g, ' ') : el.innerText.replace(/\n+$/, ''); el.style.textTransform = tt; return v; };
  const onInput = (e) => {
    const el = e.target && e.target.closest && e.target.closest('[contenteditable="true"][data-role]');
    if (!el) return;
    const role = parseInt(el.dataset.role, 10); const lg = lang();
    const P = getP(); const inv = P.inv || {}; inv[lg] = Object.assign({}, inv[lg], { [role]: typed(el) });
    setP({ inv });
    if (el.dataset.first && !e.isComposing) { if (!el.querySelector(':scope > .gen')) applyEl(el, role, true); firstWord(el); }
    style(el, el.innerText); fit(el);
  };
  const onClick = (e) => {
    const b = e.target && e.target.closest && e.target.closest('[data-invlang]');
    if (!b) return;
    setP({ invLang: b.getAttribute('data-invlang') });
    roleEls().forEach((el) => { if (el.dataset.role != null) applyEl(el, parseInt(el.dataset.role, 10), true); });
    new Set(roleEls().map((e) => e.parentElement)).forEach((c) => { if (c) { localize(c, lang()); unfitLines(c); fitLines(c); } });
    paintToggle();
  };
  document.addEventListener('input', onInput); document.addEventListener('click', onClick);
  // the account name can arrive a moment after the page
  [1200, 3000].forEach((ms) => setTimeout(() => roleEls().forEach((el) => { if (el.dataset.role != null && el.dataset.role === '2') applyEl(el, 2, false); }), ms));
  init();
}
