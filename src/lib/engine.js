import { DISHES, BY_WORLD, CATALOG, AISLES, FORGET, SECS, SEC_LABEL } from './data';
import { WORLDS, BUDGETS } from './themes';

export const BASE_PG = 3; // water and ice, per guest
export const shek = (n) => '₪' + Math.round(n).toLocaleString('en-US');
export const fmtT = (m) => (m < 60 ? m + ' min' : Math.round(m / 6) / 10 + ' h');
export const fmtClock = (m) => { m = ((m % 1440) + 1440) % 1440; let h = Math.floor(m / 60); const mm = m % 60; const ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + ':' + (mm < 10 ? '0' : '') + mm + ' ' + ap; };
export const worldId = (P) => WORLDS[P.world].id;
export const isKosher = (P) => P.diet[0] > 0;
const has = (d, t) => d.diet.includes(t);
const scale = (P) => 0.6 + (0.4 * P.guests) / 12;

export function allergyHit(P, d) {
  const a = P.allergy.toLowerCase(); if (!a) return '';
  const hit = d.allergens.filter((w) => a.includes(w.replace(/s$/, '')) || (w === 'gluten' && /wheat|gluten/.test(a)) || (w === 'dairy' && /milk|lactose|dairy/.test(a)) || (w === 'eggs' && /egg/.test(a)) || (w === 'nuts' && /nut|almond|walnut|cashew/.test(a)));
  return hit.join(', ');
}
const needs = (P) => [1, 2, 3].filter((i) => P.diet[i] > 0);
const dietOk = (d, i) => (i === 1 ? has(d, 'vegetarian') || has(d, 'vegan') : i === 2 ? has(d, 'vegan') : has(d, 'gluten_free'));
const allowed = (P, d) => !(isKosher(P) && d.kind === 'meat') && !allergyHit(P, d);

export function dishCost(P, id) { const base = DISHES[id].costPerGuestILS * P.guests; return P.ready[id] ? Math.round((base * 1.35) / 5) * 5 : base; }
export function costOf(P) { return BASE_PG * P.guests + menuOf(P).reduce((t, id) => t + dishCost(P, id), 0); }

// Pick a starting menu for the world that fits the budget tier and the special needs.
export function autoMenu(P) {
  const pool = (BY_WORLD[worldId(P)] || []).filter((d) => allowed(P, d));
  const [lo, hi] = BUDGETS[P.bud];
  const target = (lo + hi) / 2 - BASE_PG;
  const counts = [[2, 2, 1, 2], [2, 2, 2, 2], [3, 3, 2, 3]][P.bud];
  const share = [0.25, 0.38, 0.15, 0.22];
  const picked = [];
  SECS.forEach((sec, ci) => {
    const list = pool.filter((d) => d.category === sec);
    const goal = (target * share[ci]) / counts[ci];
    const used = [];
    for (let n = 0; n < counts[ci]; n++) {
      let cand = list.filter((d) => !used.includes(d.id));
      const missing = needs(P).filter((i) => !used.some((id) => dietOk(DISHES[id], i)));
      if (missing.length) { const fit = cand.filter((d) => missing.every((i) => dietOk(d, i))); const one = cand.filter((d) => dietOk(d, missing[0])); cand = fit.length ? fit : one.length ? one : cand; }
      cand.sort((a, b) => Math.abs(a.costPerGuestILS - goal) - Math.abs(b.costPerGuestILS - goal));
      if (cand[0]) used.push(cand[0].id);
    }
    picked.push(...used);
  });
  return picked;
}
export const menuOf = (P) => P.slots || autoMenu(P);

export function budgetNote(P) {
  const t = costOf(P); const pg = t / P.guests; const b = BUDGETS[P.bud];
  if (pg < b[0]) return `Under your ${b[2]} budget (${shek(b[0])}–${b[1]} a guest).`;
  if (pg > b[1]) return `Over your ${b[2]} budget (${shek(b[0])}–${b[1]} a guest) by ${shek((pg - b[1]) * P.guests)}.`;
  return `Inside your ${b[2]} budget (${shek(b[0])}–${b[1]} a guest).`;
}
export const costLine = (P) => { const t = costOf(P); return `${shek(t / P.guests)} a guest, ${shek(t)} for ${P.guests}`; };

export function metaOf(P, id) {
  const d = DISHES[id]; const w = Math.round((d.workMin * scale(P)) / 5) * 5;
  const bits = P.ready[id] ? ['Ready-made, no prep'] : [w ? fmtT(w) + ' prep' : 'no prep', d.waitMin ? fmtT(d.waitMin) + ' wait' : '', d.makeAhead ? 'can be made a day ahead' : ''];
  bits.push('~' + shek(dishCost(P, id)));
  if (d.allergens.length) bits.push('contains ' + d.allergens.join(', '));
  return bits.filter(Boolean).join(' · ');
}
export function altsFor(P, id) {
  const d = DISHES[id]; const slots = menuOf(P);
  const pool = (BY_WORLD[d.world] || []).filter((x) => x.category === d.category && x.id !== id && !slots.includes(x.id) && !(isKosher(P) && x.kind === 'meat'));
  const score = (x) => needs(P).reduce((s, i) => s + (dietOk(x, i) ? 1 : 0), 0) - (allergyHit(P, x) ? 5 : 0);
  return pool.sort((a, b) => score(b) - score(a)).slice(0, 3);
}
export function dietNotes(P) {
  const lab = ['Kosher', 'Vegetarian', 'Vegan', 'Gluten-free']; const out = [];
  if (isKosher(P)) out.push('Kosher: dairy, fish and pareve only, no meat. Check the certificate on packaged items.');
  for (let i = 1; i < 4; i++) {
    if (!P.diet[i]) continue;
    const miss = ['starter', 'main', 'dessert'].filter((c) => !menuOf(P).some((id) => DISHES[id].category === c && dietOk(DISHES[id], i)));
    out.push(`${lab[i]} (${P.diet[i]}): ${miss.length ? 'nothing yet in ' + miss.map((c) => SEC_LABEL[c].toLowerCase()).join(', ') + '. Swap one in.' : 'covered in every course.'}`);
  }
  return out;
}

// ---- shopping list: free-text ingredient names, catalog knows pack sizes for common ones
function packQty(name, total, unit) {
  const c = CATALOG[name];
  if (!c) return Math.round(total * 10) / 10 + ' ' + unit;
  const m = c.mode;
  if (m === 'kg') return Math.max(0.5, Math.ceil(total / 500 - 0.1) * 0.5) + ' kg';
  if (m === 'n') return String(Math.max(1, Math.ceil(total - 0.1)));
  if (m === 'bunch') { const n = Math.max(1, Math.ceil(total - 0.2)); return n + (n > 1 ? ' bunches' : ' bunch'); }
  if (m === 'one') return '1 each';
  const n = Math.max(1, Math.ceil(total / c.packSize - 0.05));
  return `${n} ${c.packNoun}${n > 1 ? 's' : ''} (${c.packSize}${c.packUnit ? ' ' + c.packUnit : ''})`;
}
export function shopItems(P) {
  const tot = {}; const unit = {}; const by = {};
  menuOf(P).forEach((id) => { if (P.ready[id]) return; const d = DISHES[id]; d.ingredientsPerGuest.forEach((r) => { tot[r.name] = (tot[r.name] || 0) + r.qty * P.guests; unit[r.name] = r.unit; (by[r.name] = by[r.name] || []); if (!by[r.name].includes(d.name)) by[r.name].push(d.name); }); });
  const add = (n, q, u, who) => { tot[n] = (tot[n] || 0) + q; unit[n] = unit[n] || u; (by[n] = by[n] || []).push(who); };
  add('Still water', 1000 * P.guests, 'ml', 'Drinks'); add('Ice', 400 * P.guests, 'g', 'Drinks');
  const out = Object.keys(tot).map((n) => ({ id: n, n, q: packQty(n, tot[n], unit[n]), a: CATALOG[n] ? CATALOG[n].aisle : 'Pantry', d: by[n], basic: !!(CATALOG[n] && CATALOG[n].basic) }));
  FORGET.forEach((f, i) => out.push({ id: 'f' + i, n: f[0], q: f[1], a: 'Easy to forget', d: ['Easy to forget'], basic: false }));
  menuOf(P).forEach((id) => { if (P.ready[id]) out.push({ id: 'r' + id, n: DISHES[id].name + ', ready-made', q: '1 order', a: 'Ready-made', d: ['Ready-made'], basic: false }); });
  return out;
}
export const shopAisles = () => [...AISLES, 'Easy to forget', 'Ready-made'];

export function todoOf(P) {
  const A = P.start; const f = scale(P);
  const names = (a) => a.map((d) => d.name.toLowerCase()).join(', ');
  const mk = menuOf(P).map((id) => DISHES[id]);
  const own = mk.filter((d) => !P.ready[d.id]);
  const week = ['Check the final headcount', 'Check you have glasses, platters and an extension cord'];
  if (isKosher(P)) week.push('Check the kosher certificate on packaged items');
  if (P.allergy.trim()) week.push('Tell your guests with allergies what is on the menu');
  const before = ['Go shopping, with the list below'];
  if (mk.some((d) => P.ready[d.id])) before.push('Pick up the ready-made dishes');
  own.filter((d) => d.makeAhead).sort((a, b) => b.waitMin - a.waitMin).forEach((d) => before.push('Make the ' + d.name.toLowerCase() + (d.waitMin >= 120 ? '. Plan for ' + fmtT(d.waitMin) + ' of waiting' : '')));
  const day = [];
  own.filter((d) => !d.makeAhead && d.waitMin > 0 && !d.finishAtServing).forEach((d) => day.push([A - d.waitMin - Math.round(d.workMin * f) - 20, `Start the ${d.name.toLowerCase()}. ${fmtT(d.waitMin)} of waiting`]));
  const pre = own.filter((d) => !d.makeAhead && d.waitMin === 0 && !d.finishAtServing && d.category !== 'drink');
  if (pre.length) day.push([A - Math.round(pre.reduce((s, d) => s + d.workMin, 0) * f) - 25, 'Make the ' + names(pre)]);
  const dr = own.filter((d) => !d.makeAhead && d.category === 'drink');
  if (dr.length) day.push([A - 45, 'Mix the drinks: ' + names(dr)]);
  day.push([A - 180, 'Set the table'], [A - 60, 'Put the drinks on ice and light the candles'], [A - 15, 'Put the playlist on. Everything is ready before the guests arrive']);
  day.sort((a, b) => a[0] - b[0]);
  const after = [];
  const fm = own.filter((d) => !d.makeAhead && d.finishAtServing && d.category === 'main');
  if (fm.length) after.push([A + 45, 'Cook and serve the mains: ' + names(fm)]);
  const fd = own.filter((d) => !d.makeAhead && d.finishAtServing && d.category === 'dessert');
  if (fd.length) after.push([A + 105, 'Serve the desserts: ' + names(fd)]);
  const out = [{ when: 'Today', items: ['Send the invitation to your guests', 'Order the table set and candles'] }, { when: 'A week before', items: week }, { when: 'The day before', items: before }, { when: 'Party day', items: day.map((x) => fmtClock(x[0]) + '. ' + x[1]) }];
  if (after.length) out.push({ when: 'When guests are here', items: after.map((x) => fmtClock(x[0]) + '. ' + x[1]) });
  return out;
}
