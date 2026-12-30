// Converts design/canvas-sources/*.dc.html into JS modules the DC runtime can render.
import fs from 'node:fs';
import path from 'node:path';
import { tweak2 } from './tweaks2.mjs';
import { live } from './live.mjs';
const EXTRA = fs.readFileSync('scripts/helpers-extra.js', 'utf8');
const SRC = 'design/canvas-sources', OUT = 'src/dc/pages';
const blobs = {};
for (const f of fs.readdirSync('public/blob')) blobs[f.split('.')[0]] = f;
// the invitation card: same markup in step 3 (editable), on the plan and on the guest page
const invMarkup = (v, o) => `<div style="width:${Math.round(440 * (o.k || 0.8334))}px;height:${Math.round(660 * (o.k || 0.8334))}px;position:relative;margin:${o.margin};border:2px solid #2A1F1A;box-sizing:content-box;border-radius:4px;box-shadow:5px 5px 0 #2A1F1A;overflow:hidden"><div style="width:440px;height:660px;transform:scale(${o.k || 0.8334});transform-origin:0 0"><div ${o.id ? 'id="' + o.id + '" ' : ''}style="{{ ${v}.box }}"><div ${o.ed && o.ed + ' data-r="0"'} style="{{ ${v}.intro }}"><span ${o.gen}>${o.intro}</span></div><div ${o.ed && o.ed + ' data-r="1"'} data-first="{{ ${v}.first }}" data-maxh="{{ ${v}.maxH }}" style="{{ ${v}.title }}">${o.ed ? `<span ${o.gen}>${o.title}</span>` : `<sc-if value="{{ ${v}.first }}" hint-placeholder-val="{{ false }}"><span style="{{ ${v}.first }}">{{ ${v}.w1 }}</span><span>{{ ${v}.w2 }}</span></sc-if><sc-if value="{{ ${v}.one }}" hint-placeholder-val="{{ true }}"><span>${o.title}</span></sc-if>`}</div><div style="{{ ${v}.when }}">{{ dateLong }} · {{ timeTxt }}</div><sc-if value="{{ ${v}.rows }}" hint-placeholder-val="{{ false }}"><div class="{{ ${v}.rowsCls }}" style="{{ ${v}.rows }}"><div class="invh" data-he="הזמנה">Invitation</div><div class="invrow"><span class="l" data-he="מתי">When</span><div class="v"><div>{{ dateLong }}</div><div class="i"><span class="fr">from </span>{{ timeTxt }}</div></div></div><div class="invrow"><span class="l" data-he="איפה">Where</span><div class="v">{{ placeTxt }}<sc-if value="{{ ${v}.wear }}" hint-placeholder-val="{{ false }}"><div class="wearin">{{ ${v}.wear }}</div></sc-if></div></div><sc-if value="{{ ${v}.wear }}" hint-placeholder-val="{{ false }}"><div class="invrow wear"><span class="l" data-he="לבוש">Wear</span><div class="v">{{ ${v}.wear }}</div></div></sc-if></div></sc-if><div ${o.ed && o.ed + ' data-r="2"'} style="{{ ${v}.host }}"><span ${o.gen}>${o.host}</span></div><div style="{{ ${v}.place }}">{{ placeLow }}</div><div ${o.ed && o.ed + ' data-r="3"'} style="{{ ${v}.tag }}"><span ${o.gen}>${o.tag || '{{ ' + v + '.tagText }}'}</span></div></div></div></div>`;
// last step for every page: what belongs to a world is read from the admin, not from the board (scripts/live.mjs)
const put = (name, t, s) => { const r = live(name, t, s); fs.writeFileSync(path.join(OUT, name + '.js'), 'export default ' + JSON.stringify({ name, template: r.t, script: r.s }) + ';\n'); };
const cutDiv = (t, i) => { let d = 0; for (let k = i; k < t.length; k++) { if (t.startsWith('<div', k)) d++; else if (t.startsWith('</div>', k)) { d--; if (!d) return k + 6; } } return -1; };
const swapDiv = (t, start, html) => { const i = t.indexOf(start); if (i < 0) { console.warn('invitation: missing ' + start.slice(0, 60)); return t; } return t.slice(0, i) + html + t.slice(cutDiv(t, i)); };
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const HELPERS = `const __MON = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const __DAY = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const __iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const nextSat = () => { const d = new Date(); d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7)); return __iso(d); };
function dateVals(P) {
  const d = new Date((P.date || nextSat()) + 'T12:00:00');
  const dm = d.getDate() + ' ' + __MON[d.getMonth()];
  const place = (P.place || '').trim() || 'My place';
  return { dateIso: __iso(d), dateMin: __iso(new Date()), dateShort: __DAY[d.getDay()].slice(0, 3) + ', ' + d.getDate() + ' ' + __MON[d.getMonth()].slice(0, 3), dateLong: __DAY[d.getDay()] + ' ' + dm, dateFull: dm + ' ' + d.getFullYear(), dateStack: d.getDate() + '\\n' + __MON[d.getMonth()].toLowerCase() + '\\n' + d.getFullYear(), dateLow: (dm + ' ' + d.getFullYear()).toLowerCase(), tStart: Math.min(56, Math.floor(560 / ((10 + (WORLDS[P.world] || '').length) * 0.47))), tLoad: Math.min(52, Math.floor(640 / ((15 + (WORLDS[P.world] || '').length) * 0.47))), tReady: Math.min(64, Math.floor(700 / ((14 + (WORLDS[P.world] || '').length) * 0.47))), placeTxt: place, placeLow: place.toLowerCase() };
}
`;
// Dishes, steps, ingredients and the default menus come from the table (src/lib/dishes.js) for the world in the saved plan.
// The board's own Italian data stays as the fallback when the table cannot be read.
function dishPatch(s) {
  if (!/const (DL|MENUS|DEFAULT_SLOTS) = /.test(s)) return s;
  const boot = "const __DD = (function () { try { const _s = JSON.parse(localStorage.getItem('jtap2') || '{}'); const _d = window.__jtapC && window.__jtapC.dishData && window.__jtapC.dishData(_s.world || 0, _s.food === 0 || !window.__jtapC.fullMeal(_s.world || 0) ? 0 : 1); if (_d) _d.snack = _s.food === 0 || !window.__jtapC.fullMeal(_s.world || 0); return _d || null; } catch (e) { return null; } })();\n";
  const block = (open, close, name, repl) => {
    const i = s.indexOf(open); if (i < 0) return;
    const j = s.indexOf(close, i); if (j < 0) return;
    s = s.slice(0, i) + 'const ' + name + '_OLD' + s.slice(i + ('const ' + name).length, j + close.length) + 'const ' + name + ' = ' + repl + ';\n' + s.slice(j + close.length);
  };
  s = s.replace('const DEFAULT_SLOTS = [', boot + 'const DEFAULT_SLOTS_OLD = [');
  s = s.replace(/const DEFAULT_SLOTS_OLD = ([^\n]*);\n/, (m, a) => 'const DEFAULT_SLOTS_OLD = ' + a + ';\nconst DEFAULT_SLOTS = __DD ? (__DD.snack ? __DD.SNACKMENUS : __DD.MENUS)[1] : DEFAULT_SLOTS_OLD;\n');
  s = s.replace(/const SNACKMENUS = ([^\n]*);\n/, (m, a) => 'const SNACKMENUS = __DD ? __DD.SNACKMENUS : ' + a + ';\n');
  s = s.replace(/const MENUS = ([^\n]*);\n/, (m, a) => 'const MENUS = __DD ? __DD.MENUS : ' + a + ';\n');
  block('const DL = [', '\n];\n', 'DL', '__DD ? __DD.DL : DL_OLD');
  block('const STEPS = {', '\n};\n', 'STEPS', '__DD ? __DD.STEPS : STEPS_OLD');
  block('const CAT = {', '\n};\n', 'CAT', '__DD ? Object.assign({}, __DD.CAT) : CAT_OLD');
  // the snack budget is 60% of the tier, as the budget line on the food page says
  s = s.replace('const pg = t / P.guests; const b = BUDGETS[P.bud];', 'const pg = t / P.guests; const _f = P.food === 0 ? 0.6 : 1; const b = [Math.round(BUDGETS[P.bud][0] * _f / 5) * 5, Math.round(BUDGETS[P.bud][1] * _f / 5) * 5, BUDGETS[P.bud][2]];');
  // slots that do not belong to this world's dishes (a plan saved for another world) fall back to the default menu
  s = s.replace('return Object.assign({}, DEFAULTS, s);', "const _P = worldFood(Object.assign({}, DEFAULTS, s)); if (__DD && typeof D !== 'undefined' && (_P.slots || []).some((id) => !D[id])) { const _k = _P.slots.filter((id) => D[id]); _P.slots = _k.length ? _k : DEFAULT_SLOTS.slice(); if (!_k.length) _P.ready = {}; } return _P;");
  return s;
}

function tweak(name, t, s) {
  // Phone top bar = the desktop bar (same logo, same Log in button, no menu button), 76 px high on every page
  if (/M$/.test(name)) {
    t = t.replace(/<a href="#\/MenuM" aria-label="Menu".*?<\/svg><\/a>/s, '');
    if (t.includes('height:58px;overflow:hidden;background:#6F9B2B;position:relative"><div style="width:520px;transform:scale(.75);transform-origin:0 0">')) {
      t = t.replace('height:58px;overflow:hidden;background:#6F9B2B;position:relative"><div style="width:520px;transform:scale(.75);transform-origin:0 0">', 'background:#6F9B2B;position:relative"><div>');
      t = t.replace('top:52px;width:440px', 'top:70px;width:440px').replace('padding:78px 20px 0', 'padding:96px 20px 0');
    }
  }
  // no footer tagline, no "All vibes" in the nav
  t = t.replace(/<span>Just Throw a Party · Pick a vibe\. We did the rest\.<\/span>/g, '<span></span>');
  t = t.replace(/<a [^>]*>All vibes<\/a>/g, '');
  t = t.replace(/<a [^>]*>FAQ<\/a>/g, '');
  if (name === 'WorldItalian2') t = t.split('#/HomeGreek').join('#/WorldGreek');
  t = t.replace(/<a href="#\/(?:HomeHowM|FaqM|HomeM)" style="display:flex;align-items:center;justify-content:space-between;min-height:60px[^>]*>(?:How it works|All vibes|FAQ)<svg[\s\S]*?<\/svg><\/a>/g, '');
  t = t.replace(/#\/HomeO3/g, '#/Piece-2qpu');
  t = t.replace(/(<a href="[^"]*" style="position:absolute;left:56px;top:22px[^>]*>(?:<svg[\s\S]*?<\/svg>))All vibes/, '$1Back');
  t = t.replace(/Next: [^<.]*\./g, '');
  // bunting in the colours of each world; a "see the inspiration" link on every vibe
  const w = WLD.find((x) => x.page === name);
  if (w) {
    const link = `<a href="#/World${w.id[0].toUpperCase()}${w.id.slice(1)}" style="font-family:'Reenie Beanie',cursive;font-size:30px;line-height:1;color:#2A1F1A;text-decoration:underline;text-underline-offset:6px;text-decoration-color:#B3202A;text-decoration-thickness:3px;transform:rotate(-2deg)">see the inspiration</a>`;
    t = t.replace(/(Pick this vibe<svg[\s\S]*?<\/svg><\/a>)/, '$1' + link);
  }
  // landing: the label, the thumbnails and "more vibes coming soon" follow the button in the flow, so a two-line title never makes them collide
  {
    const lm = t.match(/<div style="position:absolute;left:668px;top:\d+px;(font-family:'Reenie Beanie'[^"]*)">or tap another vibe[\s\S]*?<\/svg><\/div>\s*<div style="position:absolute;left:668px;top:\d+px;(display:flex;gap:14px;align-items:flex-end)">/);
    const more = t.match(/<div style="position:absolute;left:1079px;top:\d+px;[^"]*">more vibes coming soon…<\/div>/);
    const anchor = 'see the inspiration</a></div>';
    if (lm && more && t.includes(anchor)) {
      const lbl = lm[0].slice(0, lm[0].indexOf('<div style="position:absolute;left:668px;top:', 10));
      const lblEnd = lm[0].indexOf('</svg></div>') + 12;
      const labelHtml = lm[0].slice(0, lblEnd).replace(/position:absolute;left:668px;top:\d+px;/, 'margin:30px 0 0 0;display:block;');
      const rowStart = t.indexOf(lm[0]) + lblEnd;
      // the thumbnail row: from its opening tag to the matching close
      let i = t.indexOf('<div style="position:absolute;left:668px;top:', rowStart), d = 0, e = i;
      for (let k = i; k < t.length; k++) { if (t.startsWith('<div', k)) d++; else if (t.startsWith('</div>', k)) { d--; if (d === 0) { e = k + 6; break; } } }
      const row = t.slice(i, e).replace(/position:absolute;left:668px;top:\d+px;/, 'margin-top:14px;');
      const moreHtml = more[0].replace(/position:absolute;left:1079px;top:\d+px;/, 'margin:14px 0 0 380px;display:block;');
      t = t.replace(t.slice(t.indexOf(lm[0]), e), '').replace(more[0], '');
      t = t.replace(anchor, anchor + labelHtml + row + moreHtml);
    }
  }
  t = t.replace(/title="([^"]*)"( style="display:block;text-decoration:none;color:#2A1F1A;flex:none" class="vt")/g, 'data-n="$1"$2');
  if (t.includes('class="vt"')) t = '<style>.vt{position:relative}.vt:hover::after{content:attr(data-n);position:absolute;left:50%;bottom:100%;transform:translateX(-50%);margin-bottom:6px;background:#2A1F1A;color:#FBF3E4;font:600 13px DM Sans,sans-serif;padding:5px 11px;border-radius:999px;white-space:nowrap;z-index:50;pointer-events:none}</style>' + t;
  if (t.includes('a07f1c67e829') || t.includes('1d3bddb1f277')) {
    const ACC = ['#B3202A', '#2F5DA8', '#161319', '#522B1A', '#8BB080', '#E07FA9', '#B8893A'], INK = ['#B3202A', '#2F5DA8', '#161319', '#522B1A', '#4F7A45', '#B5467A', '#8A6420'], FS = [76, 76, 72, 60, 64, 44, 46];
    let css = '';
    for (let i = 1; i < 7; i++) css += `html[data-w="${i}"] [style*="a07f1c67e829"]{background:linear-gradient(${ACC[i]},${ACC[i]}) top/100% 22px no-repeat,linear-gradient(${ACC[i]},${ACC[i]}) bottom/100% 22px no-repeat,#F2EAD8!important}html[data-w="${i}"] [style*="a07f1c67e829"]>div:nth-child(2){font-size:${FS[i]}px!important;top:${44 + Math.round((76 - FS[i]) * 0.55)}px!important}html[data-w="${i}"] [style*="1d3bddb1f277"]{background:linear-gradient(${ACC[i]},${ACC[i]}) top/100% 22px no-repeat,linear-gradient(${ACC[i]},${ACC[i]}) bottom/100% 22px no-repeat,#FBF3E4!important}html[data-w="${i}"] [style*="1d3bddb1f277"] div{color:${INK[i]}!important}`;
    t = '<style>' + css + '</style>' + t;
  }
  { const HK = { 'Piece-2qpu': 'italian', HomeGreek: 'greek', HomeDisco: 'disco', HomeCafe: 'cafe', HomeGarden: 'garden', HomeWine: 'wine', HomeCoquette: 'coquette' }[name]; if (false && HK) t = t.split(file(ORIG_BUNT)).join('/blob/bunt-h-' + HK + '.png'); }
  if (name === 'HomeM') {
    ['Italian Summer', 'Greek Summer', 'Disco Night', 'Birthday Caf\u00e9', 'Garden Party', 'Pink Champagne', 'Old Hollywood'].forEach((n, i) => { t = t.replace('<a href="#/HomeStart" aria-label="Pick the ' + n + ' vibe"', '<a href="#/HomeStart" onClick="{{ pick' + i + ' }}" aria-label="Pick the ' + n + ' vibe"'); });
    t = t.replace(/(onClick="\{\{ (pick\d) \}\}"[\s\S]*?<\/a>)<a class="cta" href="#\/HomeStart"/g, '$1<a class="cta" onClick="{{ $2 }}" href="#/HomeStart"');
    s = s.replace('renderVals() { return {}; }', 'renderVals() { const pk = (w) => () => { try { localStorage.setItem("jtap2", JSON.stringify({ world: w, t: Date.now() })); } catch (e) {} }; return { pick0: pk(0), pick1: pk(1), pick2: pk(2), pick3: pk(3), pick4: pk(4), pick5: pk(5), pick6: pk(6) }; }');
  }
  if (name === 'HomeM') {
    const SEE = ['#/WorldItalian2', '#/WorldGreek', '#/WorldDisco', '#/WorldCafe', '#/WorldGarden', '#/WorldWine', '#/WorldCoquette'];
    const seeLink = (k) => `<div style="text-align:center;margin:12px 0 0"><a href="${SEE[k]}" style="font-family:'Reenie Beanie',cursive;font-size:30px;line-height:1;color:#2A1F1A;text-decoration:underline;text-underline-offset:6px;text-decoration-color:#B3202A;text-decoration-thickness:3px;display:inline-block;padding:8px;transform:rotate(-2deg)">see the inspiration</a></div>`;
    let k = 0;
    t = t.replace(/(<a class="cta" onClick="\{\{ pick\d \}\}" href="#\/HomeStart"[\s\S]*?<\/a>)(<\/div>)/g, (m, a, b) => a + seeLink(k++) + b);
  }
  if (w || name === 'Piece-2qpu') { t = t.replace('width:1440px;height:900px', 'width:1440px;height:840px').replace('<span>© 2026</span>', ''); }
  for (const [k, id] of Object.entries(OLD_STEP_BUNT)) { t = t.split(file(id)).join('/blob/bunt-s-' + k + '.png'); s = s.split(file(id)).join('/blob/bunt-s-' + k + '.png'); }
  t = t.replace(/font-size:56px;line-height:1;letter-spacing:-\.02em;margin:0">Plan your/, 'font-size:{{ tStart }}px;line-height:1;letter-spacing:-.02em;margin:0;white-space:nowrap">Plan your');
  t = t.replace(/font-size:52px;line-height:1;letter-spacing:-\.02em;margin:0">Cooking up/, 'font-size:{{ tLoad }}px;line-height:1;letter-spacing:-.02em;margin:0;white-space:nowrap">Cooking up');
  t = t.replace(/font-size:64px;line-height:1;letter-spacing:-\.02em;margin:0 0 12px">Your \{\{ party \}\} is ready/, 'font-size:{{ tReady }}px;line-height:1;letter-spacing:-.02em;margin:0 0 12px;white-space:nowrap">Your {{ party }} is ready');
  const WIDX = { WorldItalian2: 0, WorldItalian2M: 0, WorldGreek: 1, WorldGreekM: 1, WorldDiscoM: 2, WorldCafeM: 3, WorldGardenM: 4, WorldWineM: 5, WorldCoquetteM: 6, WorldDisco: 2, WorldCafe: 3, WorldGarden: 4, WorldWine: 5, WorldCoquette: 6 };
  if (name in WIDX) {
    t = t.replace(/<a class="cta" href="#\/HomeStart"/g, '<a class="cta" onClick="{{ pick }}" href="#/HomeStart"');
    s = s.replace('renderVals() { return {}; }', "renderVals() { return { pick: () => { try { localStorage.setItem('jtap2', JSON.stringify({ world: " + WIDX[name] + ", t: Date.now() })); } catch (e) {} } }; }");
  }
  if (name === 'WorldItalian2M') t = t.split(file('3c40946c17fc9cfca9dfd1c04276d8e8')).join(file('251ef39a3ea972a3ae52b3e91be936c1'));
  if (name === 'WorldItalian2M') {
    const IB = 'https://www.pinterest.com/justthrowaparty/italian-summer/';
    const a1 = t.indexOf('<div style="padding-top:36px">'), b1 = t.indexOf('<div style="padding:22px 20px 0">');
    const secI = (sl, k) => `<div style="display:flex;align-items:baseline;margin:${k ? '34px' : '0'} 0 14px"><span style="font-family:'Reenie Beanie',cursive;font-size:46px;line-height:1;transform:rotate(-2deg);display:inline-block;color:#B3202A">${SEC_TITLE[sl]}</span></div><div class="pinslot" data-href="${IB}${sl}/" data-wi="0" data-sl="${sl}" data-w="320" style="min-height:380px"></div>`;
    if (a1 > 0 && b1 > a1) t = t.slice(0, a1) + '<div style="padding:36px 20px 0">' + ['mood', 'table-setup', 'food'].map(secI).join('') + '</div>' + t.slice(b1);
    t = t.split('position:sticky;bottom:60px;padding:0 20px;margin-top:24px;z-index:6').join('padding:0 20px;margin-top:24px'); t = t.replace(/width:390px;height:2390px/, 'width:390px;height:3060px').replace('https://pin.it/7IaClXUuB', IB);
  }
  if (name === 'WorldItalian2') {
    const IB = 'https://www.pinterest.com/justthrowaparty/italian-summer/';
    const a1 = t.indexOf('<div style="padding:50px 56px 0">'), b1 = t.indexOf('<div style="position:sticky;bottom:64px');
    if (a1 > 0 && b1 > a1) t = t.slice(0, a1) + '<div style="padding:50px 56px 0">' + ['mood', 'table-setup', 'food'].map((sl, k) => secHtml('#B3202A', sl, IB, k === 0)).join('') + t.slice(b1);
    t = t.replace(/height:2080px/, 'height:3050px');
  }
  if (name === 'Login' || name === 'Signup') {
    t = t.replace(/width:1440px;height:\d+px/, 'width:1440px;height:840px').replace('min-height:760px', 'height:744px;overflow:hidden')
      .replace('padding:96px 0 0', 'padding:' + (name === 'Login' ? 70 : 14) + 'px 0 0').replace(/margin-bottom:16px/g, 'margin-bottom:8px').replace('padding:34px 36px 30px', 'padding:16px 36px 14px')
      .replace('min-height:50px;padding:10px 16px', 'min-height:38px;padding:4px 16px').replace('font-size:24px;line-height:1.05;color:#B3202A;margin-top:8px', 'font-size:18px;line-height:1.05;color:#B3202A;margin-top:3px').replace('margin:0 0 22px 2px', 'margin:0 0 12px 2px').replace('font-size:64px;line-height:1', 'font-size:44px;line-height:1').replace('margin-bottom:6px">', 'margin-bottom:2px">')
      .replace('padding:64px 0 0', 'padding:22px 0 0').replace(/font-size:(?:44|48)px;line-height:1;color:#B3202A/, 'font-size:36px;line-height:1;color:#B3202A').replace(/min-height:56px/g, 'min-height:46px')
      .replace(/margin-top:16px;background:#FBF3E4/, 'margin-top:10px;background:#FBF3E4').replace(/margin-top:22px;text-align:center/g, 'margin-top:16px;text-align:center');
  }
  if (/^(Login|Signup)M?$/.test(name)) {
    const g = '<button onClick="{{ google }}" style="display:flex;align-items:center;justify-content:center;gap:12px;width:100%;min-height:46px;box-sizing:border-box;margin-top:16px;background:#FBF3E4;color:#2A1F1A;font-family:inherit;font-weight:600;font-size:17px;border:2px solid #2A1F1A;border-radius:999px;box-shadow:4px 4px 0 #2A1F1A;cursor:pointer"><svg width="20" height="20" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.9-4.7l-7.9-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>Continue with Google</button>';
    t = t.replace(/(<div style="margin-top:(?:16|22)px;text-align:center;font-size:16px">(?:New here|Already have))/, g + '$1');
    s = s.replace('renderVals() { return {}; }', "renderVals() { return { google: () => { if (window.__jtapGoogle) window.__jtapGoogle(); } }; }");
  }
  if (name === 'HomeHow') t = t.replace('left:200px;top:56px;width:1358px', 'left:91px;top:56px;width:1358px');
  if (name === 'HomeHow') t = t.replace('id="how" style="width:1440px;height:716px', 'id="how" style="width:1440px;height:840px');
  if (name === 'HomeLoading') t = t.replace('width:1440px;height:760px', 'width:1440px;height:840px').replace('height:664px', 'height:744px');
  if (/^World/.test(name)) t = t.replace(/(id="top" style="width:1440px;height:\d+px;)background:#FBF3E4;/, '$1background:#FBF3E4 radial-gradient(rgba(42,31,26,.14) 1.6px,transparent 1.7px) 0 0 / 26px 26px;');
  // logged-in state: "Hi, name" replaces Log in, and a My parties tab appears
  t = t.replace(/<a href="#\/Login" style="([^"]*)">Log in<\/a>/, (m, st) => '<sc-if value="{{ !uIn }}">' + m + '</sc-if><sc-if value="{{ uIn }}"><a href="#/MyParties" style="font-weight:600;color:#2A1F1A;text-decoration:none;padding:6px 20px 6px 8px;border:2px solid #2A1F1A;border-radius:999px;min-height:44px;box-sizing:border-box;display:inline-flex;align-items:center;gap:10px;background:#FBF3E4;box-shadow:3px 3px 0 #2A1F1A"><span style="width:30px;height:30px;border-radius:50%;background:#F3D057;border:2px solid #2A1F1A;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;font-size:15px">{{ uInit }}</span>Hi, {{ uName }}</a></sc-if>');
  t = t.replace(/<a href="#\/HomeHow"[^>]*>How it works<\/a>/g, '');
  t = t.replace(/<div style="position:absolute;left:50%;top:22px[^>]*><\/div>/g, '');
  t = t.replace(/<div style="margin-top:14px;padding-top:10px;border-top:2px dotted rgba\(42,31,26,\.3\);font-size:12\.5px;opacity:\.75">prototype view:.*?logged in<\/span><\/div>/g, '');
  t = t.replace(/ that opens right here, step \d\./g, ' that opens right here.');
  t = t.replace('Just the link, no newsletter. Have an account?', 'Just the link, no newsletter.<div style="height:10px"></div>Have an account?');
  t = t.replace(/<div style="position:absolute;left:0;right:0;bottom:0;height:44px;background:#6F9B2B"><div [^>]*><\/div><\/div>/g, '');
  if (/^World/.test(name)) t = t.split('left:91px;top:-80px').join('left:91px;top:-40px');
  if (name === 'WorldItalian2') t = t.split(file(ITALIAN_BUNT_HOME)).join(file(ORIG_BUNT)).split('https://pin.it/7IaClXUuB').join('https://www.pinterest.com/justthrowaparty/italian-summer/');
  if (name === 'MyParties') {
    t = t.replace('>N</span>Noa<', '>{{ uInit }}</span>Hi, {{ uName }}<').replace('Hi Noa, here are your parties', 'Hi {{ uName }}, here are your parties');
    t = t.replace(/<sc-if value="\{\{ banner \}\}"[\s\S]*?<\/sc-if>/, '');
    t = t.replace(/<img src="\{\{ wBunt \}\}"[^>]*scaleX\(-1\)[^>]*>/, '').replace(/<img src="\{\{ wBunt \}\}"[^>]*>/, '<img src="' + file(ORIG_BUNT) + '" alt="" style="position:absolute;left:91px;top:-40px;width:1358px;height:440px;pointer-events:none;z-index:1">');
    const a = t.indexOf('<div style="background:#FBF3E4;border:2px solid #2A1F1A;border-radius:16px;box-shadow:4px 4px 0 #2A1F1A;box-sizing:border-box;padding:26px 28px 24px;margin:6px 0 24px">');
    const b = t.indexOf('<div style="display:flex;gap:24px;margin-top:26px;font-size:16px">');
    const btn = 'display:inline-flex;align-items:center;justify-content:center;min-height:44px;box-sizing:border-box;padding:0 20px;background:#FBF3E4;color:#2A1F1A;font-weight:600;font-size:16px;border:2px solid #2A1F1A;border-radius:999px;box-shadow:2px 2px 0 #2A1F1A;cursor:pointer;text-decoration:none';
    const card = `<sc-for list="{{ parties }}" as="p"><div style="background:#FBF3E4;border:2px solid #2A1F1A;border-radius:16px;box-shadow:4px 4px 0 #2A1F1A;box-sizing:border-box;padding:20px 26px;margin:6px 4px 20px"><div style="font-family:'Reenie Beanie',cursive;font-size:30px;line-height:1;color:#B3202A;margin:0 0 6px">{{ p.kicker }}</div><div style="font-family:'Gloock',serif;font-size:34px;line-height:1.05">{{ p.title }}</div><div style="font-size:17px;margin:6px 0 16px">{{ p.meta }}</div><div style="display:flex;gap:12px;flex-wrap:wrap"><a href="{{ p.openHref }}" onClick="{{ p.open }}" style="${btn.replace('min-height:44px', 'min-height:48px').replace('background:#FBF3E4', 'background:#F3D057').replace('box-shadow:2px 2px 0', 'box-shadow:3px 3px 0')}">{{ p.openLabel }}</a><a href="#/HomeStart" onClick="{{ p.again }}" style="${btn}">Plan it again</a></div></div></sc-for>`;
    const empty = `<sc-if value="{{ noParties }}"><div style="background:#FBF3E4;border:2px solid #2A1F1A;border-radius:16px;box-shadow:4px 4px 0 #2A1F1A;padding:26px 28px;margin:6px 4px 20px"><div style="font-family:'Gloock',serif;font-size:34px;line-height:1.05">No parties yet</div><div style="font-size:17px;margin-top:6px">Plan one and it will wait for you here.</div></div></sc-if>`;
    const fresh = `<a href="#/Piece-2qpu" style="display:block;border:2px dashed #2A1F1A;border-radius:16px;padding:20px 24px;margin:6px 4px 0;color:#2A1F1A;text-decoration:none"><div style="font-family:'Reenie Beanie',cursive;font-size:30px;line-height:1;color:#B3202A;margin:0 0 6px">something new</div><div style="font-family:'Gloock',serif;font-size:28px;line-height:1.1">Plan a new party</div><div style="font-size:16px;margin-top:4px">Pick a vibe, we do the rest.</div></a>`;
    if (a > 0 && b > a) t = t.slice(0, a) + '<div style="max-height:560px;overflow:auto;padding:2px">' + card + empty + fresh + '</div>' + t.slice(b);
    t = t.replace('left:170px;top:28px;width:1100px;bottom:60px', 'left:170px;top:98px;width:1100px;bottom:60px').replace('position:absolute;left:214px;top:84px;width:1012px', 'position:absolute;left:214px;top:154px;width:1012px');
    s = s.replace('this.state = { P: loadP(), banner: true }', 'this.state = { P: Object.assign(loadP(), { world: 0 }), banner: false }');
    t = t.replace(/<a href="#" style="[^"]*">Account<\/a>/, '').replace(/<a href="#\/Login" style="([^"]*)">Log out<\/a>/, '<a href="#/" onClick="{{ logout }}" style="$1">Log out</a>');
  }
  if (name === 'HomeStep6' || name === 'HomeStep6M') {
    s = s.replace('  upd(patch) { saveP(patch); this.setState({ P: Object.assign({}, this.state.P, patch) }); }', "  upd(patch) { saveP(patch); this.setState({ P: Object.assign({}, this.state.P, patch) }); this.persist(); }\n  persist() { try { if (window.__jtapSaveParty) window.__jtapSaveParty(this.state.P); } catch (e) {} }");
    s = s.replace(/\n  renderVals\(\) \{/, '\n  _rv() {');
    s = s.replace('class Component extends DCLogic {', "class Component extends DCLogic {\n  renderVals() { if (!this._pers) { this._pers = true; if (!this.state.P.pid) { const pid = Math.random().toString(36).slice(2, 10) + Date.now().toString(36); saveP({ pid }); this.state.P = Object.assign({}, this.state.P, { pid }); } setTimeout(() => this.persist(), 0); } return this._rv(); }");
  }
  t = t.replace(/<a href="#\/MyParties" (style="[^"]*padding:6px 20px 6px 8px)/g, '<a href="#/MyParties" data-userpill="1" $1');
  // date + place come from the plan
  t = t.replace(/Saturday 14 June/g, '{{ dateLong }}').replace(/14 June 2026/g, '{{ dateFull }}').replace(/14 june 2026/g, '{{ dateLow }}').replace(/my house, tlv/g, '{{ placeLow }}');
  t = t.replace(/14\njune\n2026/g, '{{ dateStack }}');
  t = t.replace(/<div style="([^"]*)"><span>Sat, 14 June<\/span>(<span[^>]*>pick<\/span>)<\/div>/, (m, st, pick) => '<div style="' + st + ';position:relative;cursor:pointer"><span>{{ dateShort }}</span>' + pick + '<input type="date" value="{{ dateIso }}" min="{{ dateMin }}" onInput="{{ onDate }}" onClick="{{ openDate }}" aria-label="Pick the date" style="position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;border:0"></div>');
  t = t.replace(/<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">My place, Tel Aviv<\/span>/, '<input value="{{ place }}" onInput="{{ onPlace }}" placeholder="Where is it?" aria-label="Where" style="flex:1;min-width:0;border:0;outline:0;background:transparent;font:inherit;color:inherit;padding:0">');
  // loading screen: five steps that tick in time with the bar, then straight on
  if (/^HomeLoadingM?$/.test(name)) {
    t = t.replace(/<div style="margin-top:26px;opacity:0;animation:fadeup \.6s ease forwards;animation-delay:4\.8s"><a href="#\/HomeStep6M?"[\s\S]*?<\/a><\/div>/, '');
    const rs = '<div style="display:flex;align-items:center;gap:14px;padding:11px 0;';
    const parts = t.split(rs);
    if (parts.length !== 6) console.warn(name + ': loading rows', parts.length - 1);
    t = parts.map((x, i) => { if (!i) return x; let n = 0; return x.replace(/animation-delay:[\d.]+s/g, () => 'animation-delay:' + (n++ === 0 ? (i - 1 + 0.1).toFixed(1) : String(i)) + 's'); }).join(rs);
    t = t.replace(/animation:fill 5s ease-out/, 'animation:fill 5s linear');
    s = s.replace('this.state = { P: loadP() };', "this.state = { P: loadP() }; setTimeout(() => { if (/HomeLoading/.test(location.hash)) location.hash = '#/HomeStep6'; }, 5600);");
  }
  // menu step
  if (/^HomeStep4M?$/.test(name)) {
    const rep = (a, c) => { if (!t.includes(a)) console.warn('step4: missing', a.slice(0, 50)); t = t.split(a).join(c); };
    t = t.replace(/>\{\{ wTable \}\}</, '>{{ menuTitle }}<');
    t = t.replace(/<div style="display:flex;align-items:baseline;justify-content:space-between;gap:16px"><div><span[^>]*>\{\{ perGuest \}\}<\/span><span[^>]*>a guest &middot; \{\{ total \}\} for \{\{ guests \}\}<\/span><\/div><div[^>]*><b>\{\{ hands \}\}<\/b> hands-on &middot; longest wait <b>\{\{ wait \}\}<\/b><\/div><\/div>/, '<div style="display:flex;align-items:stretch;justify-content:space-between;gap:16px"><div><div style="font-family:\'Gloock\',serif;font-size:32px;line-height:1">~{{ total }}</div><div style="font-size:14px;opacity:.8;margin-top:4px">estimate for {{ guests }} guests &middot; {{ perGuest }} each</div></div><div style="display:flex;align-items:stretch"><div style="padding:0 20px;border-left:2px dotted rgba(42,31,26,.4);text-align:center"><div style="font-family:\'Gloock\',serif;font-size:26px;line-height:1.1">{{ hands }}</div><div style="font-size:13px;opacity:.8;margin-top:2px">hands-on</div></div><div style="padding:0 0 0 20px;border-left:2px dotted rgba(42,31,26,.4);text-align:center"><div style="font-family:\'Gloock\',serif;font-size:26px;line-height:1.1">{{ wait }}</div><div style="font-size:13px;opacity:.8;margin-top:2px">longest wait</div></div></div></div>');
    t = t.replace('{{ perGuest }}</span>', '~{{ total }}</span>').replace(/a guest &middot; \{\{ total \}\} for \{\{ guests \}\}<\/span>/, 'estimate for {{ guests }} guests &middot; {{ perGuest }} each</span>');
    t = t.replace(/<div style="font-size:14px;margin-top:4px;font-weight:600">\{\{ budgetNote \}\}<\/div>/, '<sc-if value="{{ overNote }}"><div style="font-size:14px;margin-top:4px;font-weight:600;color:#B3202A">{{ overNote }}</div></sc-if>');
    t = t.replace(/<div style="font-size:13\.5px;opacity:\.8;margin-top:2px">\{\{ budgetNote \}\}<\/div>/, '<sc-if value="{{ overNote }}"><div style="font-size:13.5px;margin-top:2px;font-weight:600;color:#B3202A">{{ overNote }}</div></sc-if>');
    t = t.replace(/<div style="font-size:13px;opacity:\.75;margin-top:2px">Everything included: food, drinks, water and ice\. Table and decor are extra\.<\/div>/, '');
    // the three dots open a small menu on hover, not another row
    const tg = t.match(/<div onClick="\{\{ r\.toggleMore \}\}"[^>]*>\{\{ r\.moreLabel \}\}<\/div>/);
    const ac = t.match(/<sc-if value="\{\{ r\.moreOpen \}\}"[^>]*><div style="display:flex;gap:22px;margin:2px 0 4px">([\s\S]*?Remove<\/div>)<\/div><\/sc-if>/);
    if (tg && ac) {
      t = t.replace(ac[0], '');
      const items = ac[1].split('text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:3px;').join('').split('white-space:nowrap').join('white-space:nowrap;display:block;padding:10px 22px');
      t = t.replace(tg[0], '<div class="mw" style="position:relative;flex:none">' + tg[0] + '<div class="mm" style="position:absolute;right:0;top:24px;z-index:20;flex-direction:column;padding:4px 0;background:#FBF3E4;border:2px solid #2A1F1A;border-radius:14px;box-shadow:3px 3px 0 #2A1F1A;overflow:hidden;{{ r.mmCss }}">' + items + '</div></div>');
    } else console.warn('step4: more menu not found');
    t = t.replace('</helmet>', '<style>.mw .mm{display:none}.mw:hover .mm{display:flex}.mm>div+div{border-top:1.5px solid rgba(42,31,26,.22)}.mm>div:hover{background:rgba(243,208,87,.35)}@keyframes swapin{0%{opacity:0;transform:translateY(-10px)}100%{opacity:1;transform:none}}</style></helmet>');
    rep('padding:6px 0;border-bottom:2px dotted rgba(42,31,26,.25)">', 'padding:6px 0;border-bottom:2px dotted rgba(42,31,26,.25);{{ r.anim }}">');
    t = t.replace('<textarea rows="3" value="{{ ing }}"', '<div style="display:flex;align-items:center;gap:8px;margin-top:8px;flex-wrap:wrap"><span style="font-size:14.5px">It is a</span><sc-for list="{{ catChips }}" as="c" hint-placeholder-count="4"><div onClick="{{ c.click }}" role="button" style="{{ c.css }}">{{ c.t }}</div></sc-for></div><sc-if value="{{ scaleNote }}"><div style="font-size:13.5px;opacity:.8;margin-top:6px">{{ scaleNote }}</div></sc-if><textarea rows="3" value="{{ ing }}"');
    const sr = (a, c) => { if (!s.includes(a)) console.warn('step4 script: missing', a.slice(0, 60)); s = s.replace(a, c); };
    sr('this.setState({ swapFor: null });', 'this.setState({ swapFor: null, flash: nid, lastOut: id }); setTimeout(() => this.setState({ flash: null }), 800);');
    sr('swapFor: null, moreFor: null,', 'swapFor: null, moreFor: null, catSel: null, flash: null, lastOut: null,');
    sr("showSwap: true, swapLabel: open ? 'Close' : 'Swap'", "showSwap: altsFor(P, id, 8).length > 0, swapLabel: 'Swap'");
    sr("moreOpen: mo, moreLabel: mo ? '✕' : '⋯', toggleMore: () => this.setState({ moreFor: mo ? null : 'd' + id }),", "moreOpen: mo, mmCss: mo ? 'display:flex' : '', anim: this.state.flash === id ? 'animation:swapin .45s ease;' : '', moreLabel: mo ? '✕' : '⋯', toggleMore: () => this.setState({ moreFor: mo ? null : 'd' + id }),");
    sr("return { moreOpen: mo, moreLabel:", "return { moreOpen: mo, mmCss: mo ? 'display:flex' : '', anim: '', moreLabel:");
    sr('swap: () => this.setState({ swapFor: open ? null : id }),', 'swap: () => { const a = altsFor(P, id, 8).filter((x) => x.id !== this.state.lastOut); const c = a.length ? a : altsFor(P, id, 8); if (c.length) this.pick(id, c[Math.floor(Math.random() * c.length)].id); },');
    sr('function altsFor(P, id) {', 'function altsFor(P, id, n) {');
    sr('.slice(0, 3);\n}\nfunction metaOf', '.slice(0, n || 3);\n}\nfunction metaOf');
    sr("+ ', serves ' + e.n + '.',", "+ (e.from && e.from !== e.n ? ', written for ' + e.from + ', multiplied for ' + e.n + '.' : ', serves ' + e.n + '.'),");
    sr("it.id = 'x' + Date.now(); it.n = n; it.ing = lines; it.ready = false;", "if (this.state.catSel != null) it.cat = this.state.catSel; const k = P.guests / n; it.id = 'x' + Date.now(); it.from = n; it.n = P.guests; it.ing = k === 1 ? lines : lines.map((x) => scaleLine(x, k)); it.ready = false;");
    sr("this.setState({ draft: '', ing: '', adding: false, serves: P.guests });", "this.setState({ draft: '', ing: '', adding: false, serves: P.guests, catSel: null });");
    sr('const { P, swapFor, moreFor, adding, draft, serves, ing, recView } = this.state;', 'const { P, swapFor, moreFor, adding, draft, serves, ing, recView, catSel } = this.state;');
    sr('addDish: () => this.addDish(),', "addDish: () => this.addDish(), menuTitle: ['One long table, from the first antipasto to the last tiramisu', 'Sun, olive oil and plates made to be shared', 'Little bites for a crowd that never leaves the floor', 'Pastries, coffee and a slow, sunny afternoon', 'Fresh, green and eaten outside under the trees', 'Small plates for a very long pour', 'Pretty little bites, all pink and sugar-dusted'][P.world || 0], overNote: /^Over/.test(budgetNote(P)) ? budgetNote(P) : '', catChips: ['Starter', 'Main', 'Dessert', 'Drink'].map((t, i) => ({ t, click: () => this.setState({ catSel: i }), css: 'cursor:pointer;padding:4px 14px;border-radius:999px;font-size:14.5px;' + (i === (catSel != null ? catSel : guessCat(draft.trim())) ? 'background:#F3D057;border:2px solid #2A1F1A' : 'background:transparent;border:2px dashed #2A1F1A') })), scaleNote: (() => { const n = parseInt(serves, 10); if (!n || n === P.guests) return ''; const k = Math.round(P.guests / n * 100) / 100; return 'Written for ' + n + '. We multiply every amount by ' + k + ' for your ' + P.guests + ' guests.'; })(),");
    s = s.replace('class Component extends DCLogic', `function guessCat(v) {
  if (/^(https?:\\/\\/)?[^\\s]+\\.[^\\s]+$/.test(v)) return 1;
  const l = v.toLowerCase();
  return /spritz|wine|cocktail|juice|lemonade|beer|punch|tea|coffee|mojito/.test(l) ? 3 : /cake|cookie|ice cream|tart|pie|mousse|brownie|sorbet|pudding|fruit|tiramisu|cannoli|gelato/.test(l) ? 2 : /salad|dip|soup|bread|skewer|hummus|bruschetta|olive|cheese|antipast/.test(l) ? 0 : 1;
}


function scaleLine(l, k) {
  const m = l.match(/^(~?\\s*)(\\d+\\s+\\d\\/\\d|\\d+\\/\\d+|\\d+(?:[.,]\\d+)?|[\\u00bd\\u00bc\\u00be\\u2153\\u2154])(\\s*[-\\u2013]\\s*(\\d+(?:[.,]\\d+)?))?(.*)$/);
  if (!m) return l;
  const val = (x) => { const U = { '\\u00bd': 0.5, '\\u00bc': 0.25, '\\u00be': 0.75, '\\u2153': 1 / 3, '\\u2154': 2 / 3 }; if (U[x]) return U[x]; if (/\\s\\d\\/\\d/.test(x)) { const [w, f] = x.split(/\\s+/); const [a, b] = f.split('/'); return +w + a / b; } if (x.includes('/')) { const [a, b] = x.split('/'); return a / b; } return parseFloat(x.replace(',', '.')); };
  const fmt = (n) => String(Math.round(n * 100) / 100);
  return m[1] + fmt(val(m[2]) * k) + (m[4] ? '-' + fmt(parseFloat(m[4].replace(',', '.')) * k) : '') + m[5];
}
class Component extends DCLogic`);
  }
  // snacks cost less than a full meal
  s = s.replace("budCap: shek(R[0]) + '\\u2013' + R[1] + ' a guest, about ' + shek(R[0] * P.guests) + '\\u2013' + shek(R[1] * P.guests)", "budCap: (() => { const f = P.food === 0 ? 0.6 : 1, a = Math.round(R[0] * f / 5) * 5, z = Math.round(R[1] * f / 5) * 5; return shek(a) + '\\u2013' + z + ' a guest, about ' + shek(a * P.guests) + '\\u2013' + shek(z * P.guests); })()");
  if (/^HomeStep4M?$/.test(name)) t = t.replace('{{ wLead }} We picked', 'We picked');
  s = s.replace(/const base = d\.cpg \* P\.guests;/g, 'const base = d.cpg * P.guests * (P.food === 0 ? 0.6 : 1);').replace(/r\[1\] \* P\.guests/g, 'r[1] * P.guests * (P.food === 0 ? 0.6 : 1)');
  // invitation step: no "Optional", no date/place line, a language switch
  if (/^HomeStep3M?$/.test(name)) {
    // each world's own chosen designs, two or three of them
    for (const n of [0, 1, 2]) t = swapDiv(t, '<div style="position:relative;width:440px;height:550px;', '<!--inv' + n + '-->');
    for (const n of [0, 1, 2]) t = t.replace('<!--inv' + n + '-->', invMarkup('ic' + n, { margin: '6px 0 0 94px', ed: 'contenteditable="true" spellcheck="false"', gen: 'class="gen" style="text-decoration-color:currentColor;text-decoration-thickness:1px"', intro: 'Join us for', title: '{{ party }}', host: 'Hosted by Noa' }));
    s = s.replace('v0: view === 0, v1: view === 1, v2: view === 2,', 'v0: view === 0, v1: view === 1, v2: view === 2, ic0: inviteCard(P, 0), ic1: inviteCard(P, 1), ic2: inviteCard(P, 2),')
      .replace('(view + 2) % 3', '(view + invCount(P) - 1) % invCount(P)').replace('(view + 1) % 3', '(view + 1) % invCount(P)')
      .replace('dots: [0, 1, 2].map(', 'dots: [0, 1, 2].slice(0, invCount(P)).map(').replace('view: 0, P: loadP()', 'view: invPick(loadP()), P: loadP()');
    t = t.replace('Optional. Guests see', 'Guests see');
    t = t.replace(/<div style="margin-top:6px">Date and place come from step 1\. <a [^>]*>Change<\/a><\/div>/, '');
    const pill = (l, tx) => `<span data-invlang="${l}" role="button" style="cursor:pointer;display:inline-flex;align-items:center;min-height:28px;padding:0 12px;border:2px solid #2A1F1A;border-radius:999px;font-size:14px;line-height:1">${tx}</span>`;
    t = t.replace('Tap one to change it.</div>', 'Tap one to change it.</div><div style="margin-top:10px;display:flex;align-items:center;gap:8px">' + pill('en', 'English') + pill('he', 'עברית') + '</div>');
    if (name === 'HomeStep3M' && !t.includes('Tap one to change it.')) {
      t = t.replace('<div style="height:2px"></div>', '<div style="border:2px dashed #2A1F1A;border-radius:14px;padding:12px 14px;margin:6px 0 14px;font-size:14.5px;line-height:1.45"><div><span class="gen" style="font-weight:600">Dotted lines</span> are ours. Tap one to change it.</div><div style="margin-top:10px;display:flex;align-items:center;gap:8px">' + pill('en', 'English') + pill('he', 'עברית') + '</div></div>');
    }
  }
  // special food needs: closed by default
  if (/^HomeFoodM?$/.test(name)) {
    const h = '<div style="font-weight:600;font-size:16px;margin-bottom:2px">Special food needs</div>';
    const i = t.indexOf(h);
    if (i > 0) {
      const st = i + h.length; let d = 0, e = st;
      for (let k = st; k < t.length; k++) { if (t.startsWith('<div', k)) d++; else if (t.startsWith('</div>', k)) { d--; if (d === 0) { e = k + 6; break; } } }
      const head = '<div onClick="{{ toggleDiet }}" role="button" style="display:flex;align-items:center;justify-content:space-between;gap:12px;cursor:pointer"><div><div style="font-weight:600;font-size:16px">Special food needs &amp; allergies</div><div style="font-size:14.5px;opacity:.75;margin-top:2px">{{ dietSum }}</div></div><span style="font-size:22px;line-height:1;transform:{{ dietRot }};display:inline-block">›</span></div>';
      t = t.slice(0, i) + head + '<sc-if value="{{ dietShow }}"><div style="margin-top:12px">' + t.slice(st, e) + '</div></sc-if>' + t.slice(e);
      s = s.replace('foodChips:', "dietShow: this.state.dietShow, dietRot: this.state.dietShow ? 'rotate(90deg)' : 'none', toggleDiet: () => this.setState({ dietShow: !this.state.dietShow }), dietSum: (() => { const n = ['Kosher', 'Vegetarian', 'Vegan', 'Gluten-free'].map((x, i) => P.diet[i] > 0 ? x + ' ' + P.diet[i] : '').filter(Boolean); if (P.allergy) n.push('Allergy: ' + P.allergy); return n.length ? n.join(' · ') : 'None added. Tap to add'; })(), foodChips:");
    }
  }
  // the plan and the guest page show the design that was picked in step 3
  if (/^HomeStep6M?$/.test(name)) {
    t = swapDiv(t, '<div style="width:246px;height:305px;', '<div style="width:246px;flex:none">' + invMarkup('ic', { k: 0.5, margin: '0 auto', id: 'invCard', ed: '', gen: '', intro: '{{ invIntro }}', title: '{{ invTitle }}', host: '{{ invHost }}', tag: '{{ invTag }}' }) + '</div>');
    s = s.replace('hasGuestInfo: !!guestInfo,', 'ic: inviteCard(P, invPick(P)), invTag: invText(P, 3), hasGuestInfo: !!guestInfo,');
  }
  if (name === 'GuestInviteM') {
    t = swapDiv(t, '<div style="width:356px;height:445px;', '<div style="margin-bottom:24px">' + invMarkup('ic', { k: 0.8, margin: '0 auto', ed: '', gen: '', intro: 'Join us for', title: '{{ party }}', host: 'Hosted by {{ host }}' }) + '</div>');
    s = s.replace("...themeVals(P), host: 'Noa',", "...themeVals(P), ic: inviteCard(P, invPick(P)), host: 'Noa',");
  }
  ({ t, s } = tweak2(name, t, s));
  s = dishPatch(s);
  s = s.replace('const T = THEMES[P.world] || THEMES[0];', "const T = Object.assign({}, THEMES[P.world] || THEMES[0], (window.__jtapC && window.__jtapC.themeOver && window.__jtapC.themeOver(P.world || 0)) || {});");
  s = HELPERS + EXTRA + s;
  s = s.replace('const DEFAULTS = { world: 0,', "const DEFAULTS = { date: nextSat(), place: 'My place, Tel Aviv', world: 0,");
  s = s.replace('return { party: WORLDS[P.world]', 'return { ...dateVals(P), party: WORLDS[P.world]');
  s = s.replace('timeTxt: fmtClock(P.start),', "place: P.place, onPlace: (e) => this.upd({ place: e.target.value }), onDate: (e) => { if (e.target.value) this.upd({ date: e.target.value }); }, openDate: (e) => { if (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) return; try { e.target.showPicker(); } catch (x) {} }, timeTxt: fmtClock(P.start),");
  return { template: t, script: s };
}

const WLD = [
  { id: 'greek', board: 'https://www.pinterest.com/justthrowaparty/greek-summer/', sections: true, page: 'HomeGreek', name: 'Greek Summer', acc: '#2F5DA8', img: 'f8f19836c6920e04d905afeece6c8479', chips: ['Whitewash invite', 'Meze menu', 'Ouzo &amp; wine list', 'Blue-and-white table'],
    desc: 'Sun on whitewashed walls, plates in the middle of the table and a lunch that quietly turns into dinner. Everyone reaches, everyone shares.', mood: ['whitewashed walls', 'one very long lunch', 'blue shutters', 'plates to share'] },
  { id: 'disco', board: 'https://www.pinterest.com/justthrowaparty/disco-night/', sections: true, page: 'HomeDisco', name: 'Disco Night', acc: '#161319', img: '2534d7fed16a6544f3fc51401c81c4ac', chips: ['Glitter invite', 'Playlist starter', 'Mocktail &amp; cocktail menu', 'Mirror-ball decor list'],
    desc: 'Lights down, volume up. Small bites you can eat with one hand, drinks that keep up, and a dance floor in the living room.', mood: ['mirror ball', 'one hand, one bite', 'silver and wine red', 'last song at midnight'] },
  { id: 'cafe', board: 'https://www.pinterest.com/justthrowaparty/birthday-caf%C3%A9/', sections: true, page: 'HomeCafe', name: 'Birthday Café', acc: '#522B1A', img: 'eadef097d819afd71d781a357350d88c', chips: ['Cherry-red invite', 'Brunch menu', 'Pastry shopping list', 'Coffee-bar setup'],
    desc: 'Pastries first, candles later. A birthday that feels like the best corner table at your favourite café.', mood: ['warm croissants', 'iced coffee, red straw', 'candles later', 'the corner table'] },
  { id: 'garden', board: 'https://www.pinterest.com/justthrowaparty/garden-party/', sections: true, page: 'HomeGarden', name: 'Garden Party', acc: '#8BB080', img: 'b2080b5d08032ad1cbea5cb5c2cf01fe', chips: ['Wildflower invite', 'Picnic menu', 'Lemonade &amp; rosé list', 'String-lights setup'],
    desc: 'Golden hour, lemonade in jugs and string lights coming on as the sun goes down. Shoes optional.', mood: ['golden hour', 'a jug of lemonade', 'wildflowers in a vase', 'bare feet'] },
  { id: 'wine', board: 'https://www.pinterest.com/justthrowaparty/pink-champagne/', sections: true, page: 'HomeWine', name: 'Pink Champagne', acc: '#E07FA9', img: '911a1fefa771dd356280094c8144c3c6', chips: ['Pink-ribbon invite', 'Champagne menu', 'Canap&eacute; list', 'Coupes &amp; bubbles setup'],
    desc: 'Pink bubbles, small bites and a toast to everything. A table of friends in their best, glasses never empty.', mood: ['pink bubbles', 'a toast to everything', 'small bites', 'glasses never empty'] },
  { id: 'coquette', board: 'https://www.pinterest.com/justthrowaparty/old-hollywood-night/', sections: true, page: 'HomeCoquette', name: 'Old Hollywood Night', acc: '#B8893A', img: '2346eb6139110a2813053e86457c1107', chips: ['Gold-foil invite', 'Champagne &amp; martini menu', 'Pearls &amp; candles list', 'Black-tie table setup'],
    desc: 'Champagne, pearls and candlelight. Small plates passed on silver trays and a table set like opening night.', mood: ['pearls and gold', 'candlelight', 'champagne coupes', 'opening night'] },
];
const ITALIAN_BUNT_HOME = '0b8269e81700043dd8c529fedd680ed4';
const OLD_STEP_BUNT = { greek: 'c691e976c2a1072a7d898c9439ae850a', disco: '3f6da4865290b1f35c95c94c43cae516', cafe: '212e9f4db9262492727f9d0212f7b5a1', garden: 'fc66d75bbc4b70eeaf8ceb387aa66af0', wine: '2efc7bc6d8709268d986cf6e06f89d16', coquette: '0404b6bfccb092cc55fcad95e6227476' };
const ORIG_BUNT = 'bc184ff2e33f0665a4f770661f0f33a9';
const file = (id) => '/blob/' + blobs[id];

const SEC_TITLE = { board: 'the board', mood: 'the feeling', 'table-setup': 'the table', food: 'the food' };
const WIDX_OF = (b) => { const k = WLD.findIndex((x) => x.board === b); return k >= 0 ? k + 1 : 0; };
const secHtml = (acc, slug, boardUrl, first) => `<div style="display:flex;align-items:baseline;gap:18px;margin:${first ? '0' : '50px'} 0 20px"><span style="font-family:'Reenie Beanie',cursive;font-size:56px;line-height:1;transform:rotate(-2deg);display:inline-block;color:#B3202A">${SEC_TITLE[slug]}</span></div><div class="pinslot" data-href="${boardUrl}${slug === 'board' ? '' : slug + '/'}" data-wi="${WIDX_OF(boardUrl)}" data-sl="${slug}" data-w="1300" style="min-height:420px"></div>`;
const SECS = { cafe: ['mood', 'table-setup', 'food'], garden: ['mood', 'table-setup', 'food'], wine: ['mood', 'table-setup', 'food'], greek: ['mood', 'food'], disco: ['mood', 'table-setup', 'food'], coquette: ['mood', 'table-setup', 'food'] };
function inspirationPage(raw, w, i) {
  const nxt = WLD[(i + 1) % WLD.length];
  let t = raw.replace(/\/_blob\/([0-9a-f]{32})/g, (m, id) => '/blob/' + blobs[id]);
  t = t.split('Italian Summer drawing').join(w.name + ' drawing').split('Italian Summer').join(w.name);
  t = t.split(file('f1348c38d3d9dde8960c4ee0a3625f80')).join(file(w.img));
  t = t.split(file(ITALIAN_BUNT_HOME)).join(file(ORIG_BUNT));
  t = t.replace(/(<p style="font-size:22px[^>]*>)[^<]*(<\/p>)/, '$1' + w.desc + '$2');
  ['Red-checked invite', 'Antipasti menu', 'Spritz &amp; limoncello list', 'Long-table setup'].forEach((c, k) => { t = t.replace(c, w.chips[k]); });
  // the photo grids (Italian board only) become four mood cards
  const a = t.indexOf('<div style="padding:50px 56px 0">'), b = t.indexOf('<div style="position:sticky;bottom:64px');
  const card = (txt, k) => `<div style="border:2px solid #2A1F1A;border-radius:18px;box-shadow:5px 5px 0 #2A1F1A;transform:rotate(${[-1.2, 1.2, -1, 1.4][k]}deg);background:${k % 2 ? w.acc : '#FBF3E4'};color:${k % 2 && w.id !== 'garden' && w.id !== 'wine' && w.id !== 'coquette' ? '#FBF3E4' : '#2A1F1A'};display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;min-height:240px;box-sizing:border-box;font-family:'Gloock',serif;font-size:34px;line-height:1.1">${txt}</div>`;
  const boardBlock = `<div style="padding:50px 56px 0">${(SECS[w.id] || []).map((sl, k) => secHtml(w.acc, sl, w.board, k === 0)).join('')}</div>`;
  const mood0 = `<div style="padding:50px 56px 0"><div style="display:flex;align-items:baseline;gap:18px;margin:0 0 26px"><span style="font-family:'Reenie Beanie',cursive;font-size:56px;line-height:1;transform:rotate(-2deg);display:inline-block;color:#B3202A">the feeling</span></div><div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:22px">${w.mood.map(card).join('')}</div>`;
  const mood = w.sections ? boardBlock : mood0;
  t = t.slice(0, a) + mood + t.slice(b);
  // pinterest block, next vibe
  if (w.board) t = t.replace('https://pin.it/7IaClXUuB', w.board).replace('Open the full board on Pinterest', 'Open the board on Pinterest'); else t = t.replace(/<div style="max-width:560px">.*?<\/a><\/div>(<div style="text-align:right)/s, '<div></div>$1');
  t = t.split('Try Greek Summer').join('Try ' + nxt.name).split('HomeGreek.dc.html').join('World' + nxt.id[0].toUpperCase() + nxt.id.slice(1) + '.dc.html');
  t = t.replace(/(<a href=")HomeO3\.dc\.html(" style="position:absolute;left:56px;top:22px)/, '$1' + w.page + '.dc.html$2');
  t = t.replace(/height:2080px/, 'height:' + (w.sections ? 1250 + 600 * (SECS[w.id] || []).length : 1620) + 'px');
  return t;
}

function inspirationPageM(raw, w, i) {
  const nxt = WLD[(i + 1) % WLD.length];
  const INK = { greek: '#2F5DA8', disco: '#161319', cafe: '#522B1A', garden: '#4F7A45', wine: '#B5467A', coquette: '#8A6420' }[w.id];
  let t = raw.replace(/\/_blob\/([0-9a-f]{32})/g, (m, id) => '/blob/' + blobs[id]);
  t = t.split('Italian Summer drawing').join(w.name + ' drawing').split('Italian Summer').join(w.name);
  t = t.split(file('f1348c38d3d9dde8960c4ee0a3625f80')).join(file(w.img));
  t = t.split(file('3c40946c17fc9cfca9dfd1c04276d8e8')).join(file('251ef39a3ea972a3ae52b3e91be936c1'));
  t = t.replace('height:250px;background:#B3202A', 'height:250px;background:' + w.acc).split('#B3202A').join(INK);
  t = t.replace(/(<p style="font-size:18px[^>]*>)[^<]*(<\/p>)/, '$1' + w.desc + '$2');
  ['Red-checked invite', 'Antipasti menu', 'Spritz &amp; limoncello list', 'Long-table setup'].forEach((c, k) => { t = t.replace(c, w.chips[k]); });
  const a = t.indexOf('<div style="padding-top:36px">'), b = t.indexOf('<div style="padding:22px 20px 0">');
  const dark = w.id === 'disco' || w.id === 'cafe' || w.id === 'coquette';
  const card = (txt, k) => `<div style="border:2px solid #2A1F1A;border-radius:18px;box-shadow:4px 4px 0 #2A1F1A;transform:rotate(${[-1.2, 1.2, -1, 1.4][k]}deg);background:${k % 2 ? w.acc : '#FBF3E4'};color:${k % 2 && dark ? '#FBF3E4' : '#2A1F1A'};min-height:120px;padding:16px;display:flex;align-items:flex-end;font-family:'Gloock',serif;font-size:24px;line-height:1.05">${txt}</div>`;
  const secsM = SECS[w.id];
  const secM = (sl, k) => `<div style="display:flex;align-items:baseline;margin:${k ? '34px' : '0'} 0 14px"><span style="font-family:'Reenie Beanie',cursive;font-size:46px;line-height:1;transform:rotate(-2deg);display:inline-block;color:${INK}">${SEC_TITLE[sl]}</span></div><div class="pinslot" data-href="${w.board}${sl === 'board' ? '' : sl + '/'}" data-wi="${WIDX_OF(w.board)}" data-sl="${sl}" data-w="320" style="min-height:380px"></div>`;
  const mood = w.sections ? `<div style="padding:36px 20px 0">${secsM.map(secM).join('')}</div>` : `<div style="padding:36px 20px 0"><div style="font-family:'Reenie Beanie',cursive;font-size:46px;line-height:1;transform:rotate(-2deg);display:inline-block;color:${INK};margin:0 0 14px">the feeling</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">${w.mood.map(card).join('')}</div></div>`;
  t = t.slice(0, a) + mood + t.slice(b);
  t = t.replace('https://pin.it/7IaClXUuB', w.board).replace('Open the full board on Pinterest', 'Open the board on Pinterest');
  t = t.split('Try Greek Summer').join('Try ' + nxt.name).split('HomeGreek.dc.html').join('World' + nxt.id[0].toUpperCase() + nxt.id.slice(1) + '.dc.html');
  t = t.split('position:sticky;bottom:60px;padding:0 20px;margin-top:24px;z-index:6').join('padding:0 20px;margin-top:24px');
  t = t.replace(/width:390px;height:2390px/, 'width:390px;height:' + (w.sections ? 1560 + 500 * secsM.length : 1960) + 'px');
  return t;
}

const ren = (x) => x.replace(/(Home|World)Coquette/g, '$1@@CQ@@').replace(/Coquette day/g, 'Old Hollywood night').replace(/Coquette/g, 'Old Hollywood').replace(/@@CQ@@/g, 'Coquette')
  .split('Pink drinks, bows on everything.').join('Pearls, gold and a little glamour.').split("cheer: 'bows on'").join("cheer: 'cheers, darling'").split('What goes on the pink table?').join('What goes on the golden table?').split('Pretty plates, pink drinks.').join('Champagne first, then the good stuff.')
  .split('Wine tasting').join('Pink champagne night').split('Wine Tasting').join('Pink Champagne').split('Cork-stamped invite').join('Pink-ribbon invite').split('Tasting menu').join('Champagne menu').split('Cheese-board list').join('Canap&eacute; list').split('Glass &amp; pairing setup').join('Coupes &amp; bubbles setup').split('Swirl, sip, pretend you taste cherry.').join('Bubbles, pink and a toast to everything.').split('What goes with the wine?').join('What goes with the bubbles?').split('Plates built around the glass.').join('Small bites built around the bubbles.').split('#C99A12').join('#E07FA9').split('201,154,18').join('224,127,169').split('Pink drinks menu').join('Champagne &amp; martini menu').split('Bows &amp; ribbons list').join('Pearls &amp; candles list').split('Pearl table setup').join('Black-tie table setup').split('Satin-bow invite').join('Gold-foil invite').split('#E07FA9').join('#B8893A').split('224,127,169').join('184,137,58');
const names = [];
for (const f of fs.readdirSync(SRC).filter((x) => x.endsWith('.dc.html'))) {
  const name = f.replace('.dc.html', '');
  let s = fs.readFileSync(path.join(SRC, f), 'utf8');
  const a = s.indexOf('<x-dc>') + 6, b = s.indexOf('</x-dc>');
  const si = s.indexOf('<script type="text/x-dc"');
  const sa = s.indexOf('>', si) + 1, sb = s.indexOf('</script>', sa);
  let template = s.slice(a, b), script = s.slice(sa, sb);
  const fix = (t) => t
    .replace(/\/_blob\/([0-9a-f]{32})/g, (m, id) => { if (!blobs[id]) throw new Error('missing blob ' + id); return '/blob/' + blobs[id]; })
    .replace(/([A-Za-z0-9_-]+)\.dc\.html/g, (m, n) => '#/' + n);
  template = ren(fix(template)); script = ren(fix(script));
  ({ template, script } = tweak(name, template, script));
  put(name, template, script);
  names.push(name);
  if (name === 'WorldItalian2M') {
    const rawFull = s.slice(a, b);
    WLD.forEach((w, i) => {
      const nm = 'World' + w.id[0].toUpperCase() + w.id.slice(1) + 'M';
      const tt = fix(inspirationPageM(rawFull, w, i));
      const r = tweak(nm, tt, 'class Component extends DCLogic { renderVals() { return {}; } }');
      put(nm, r.template, r.script);
      names.push(nm);
    });
  }
  if (name === 'WorldItalian2') {
    const rawFull = s.slice(a, b);
    WLD.forEach((w, i) => {
      const nm = 'World' + w.id[0].toUpperCase() + w.id.slice(1);
      let tt = inspirationPage(rawFull, w, i);
      tt = fix(tt);
      const r = tweak(nm, tt, 'class Component extends DCLogic { renderVals() { return {}; } }');
      put(nm, r.template, r.script);
      names.push(nm);
    });
  }
}
fs.writeFileSync(path.join(OUT, 'index.js'), names.map((n) => `import ${JSON.stringify(n).replace(/[^\w]/g, '_').replace(/^_|_$/g, 'P_')} from './${n}.js';`).join('\n') + '\n' +
  'export default {' + names.map((n) => JSON.stringify(n) + ':' + JSON.stringify(n).replace(/[^\w]/g, '_').replace(/^_|_$/g, 'P_')).join(',') + '};\n');
console.log(names.length, 'pages');
