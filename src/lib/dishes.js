// Turns the dish rows of the table (baseline + admin edits) into what the design boards' page scripts expect:
// rows for DL, STEPS, CAT and the default menus per budget. One call per world and mode (food 1 = full meal, 0 = snacks).
import base from '../../data/table.json';

const CATALOG = base.catalog || {};
const BYLOW = Object.fromEntries(Object.keys(CATALOG).map((k) => [k.toLowerCase(), k]));
export const keyOf = (n) => (n === 'Still water' ? 'wat' : n === 'Ice' ? 'ice' : 'k_' + n.toLowerCase().replace(/[^a-z0-9]+/g, '_'));
const TAG = { vegetarian: 'v', vegan: 'vg', gluten_free: 'gf' };
const MEAL = ['starter', 'main', 'dessert', 'drink'];
const COUNTS = { meal: [[3, 2, 2, 1], [2, 2, 2, 2], [3, 3, 2, 2]], snack: [[3, 2], [5, 3], [6, 3]] };
const TARGET = [50, 80, 130]; // middle of Cozy, Comfortable and Go all out, per guest
const UNIT_ALIASES = { g: 'g', gr: 'g', ml: 'ml', pcs: 'pcs', pc: 'pcs', bunch: 'bunch', head: 'head', loaf: 'loaf' };

// "85 g Tomatoes" -> { n: 'Tomatoes', q: 85 }. The quantity is per guest, in the unit the catalog uses for that item.
export function parseIngText(text) {
  return String(text || '').split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const m = l.match(/^([\d.,]+)\s*([a-zA-Z]+)?\s+(.+)$/);
    if (!m) return { n: l, q: 0 };
    let name = m[3]; let unit = m[2];
    if (unit && !UNIT_ALIASES[unit.toLowerCase()]) { name = unit + ' ' + name; unit = ''; }
    const canon = BYLOW[name.trim().toLowerCase()] || name.trim().replace(/^./, (c) => c.toUpperCase());
    return { n: canon, q: parseFloat(m[1].replace(',', '.')) || 0 };
  });
}
export const ingToText = (ing) => (ing || []).map((i) => `${i.q} ${i.u ? i.u + ' ' : ''}${i.n}`).join('\n');

function catEntry(name) {
  const c = CATALOG[name];
  if (c) return [name, c.aisle, c.mode, c.size, c.unit, c.noun, c.basic];
  return [name, 4, 'pk', 1, '', 'pack', 0]; // unknown item: Pantry, one pack per started unit
}

function pool(ds, food) {
  const out = [];
  ds.forEach((d) => {
    const cats = d.cats || [];
    let cat = -1;
    if (food === 0) cat = cats.includes('drink') ? 3 : (cats.includes('snack') || cats.includes('starter')) ? 0 : -1;
    else cat = MEAL.findIndex((c) => cats.includes(c));
    if (cat >= 0) out.push({ d, cat });
  });
  return out;
}

function pickMenu(items, counts, cats, tier, scale, noMeat) {
  const chosen = [];
  cats.forEach((cat, i) => {
    let list = items.filter((x) => x.cat === cat).sort((a, b) => (a.d.costPerGuestILS - b.d.costPerGuestILS) || String(a.d.id).localeCompare(String(b.d.id)));
    const nm = list.filter((x) => x.d.kind !== 'meat');
    if (noMeat && nm.length >= Math.min(counts[i], list.length)) list = nm;
    const n = Math.min(counts[i], list.length);
    const lo = tier === 0 ? 0 : tier === 1 ? 0.25 : 0.5, hi = tier === 0 ? 0.6 : tier === 1 ? 0.8 : 1;
    for (let k = 0; k < n; k++) {
      const pos = Math.round((lo + (hi - lo) * (n === 1 ? 0.5 : k / (n - 1))) * (list.length - 1));
      let x = list[pos]; let g = 0;
      while (chosen.includes(x) && g++ < list.length) x = list[(list.indexOf(x) + 1) % list.length];
      chosen.push(x);
    }
  });
  // nudge towards the middle of the tier
  const total = () => 3 + chosen.reduce((a, x) => a + x.d.costPerGuestILS * scale, 0);
  const goal = TARGET[tier] * (scale === 1 ? 1 : 0.6);
  for (let step = 0; step < 60; step++) {
    let best = null; let bestGap = Math.abs(total() - goal);
    chosen.forEach((cur, idx) => {
      items.forEach((cand) => {
        if (cand.cat !== cur.cat || chosen.includes(cand) || (noMeat && cand.d.kind === 'meat' && cur.d.kind !== 'meat')) return;
        const t = total() - cur.d.costPerGuestILS * scale + cand.d.costPerGuestILS * scale;
        if (Math.abs(t - goal) < bestGap - 0.01) { bestGap = Math.abs(t - goal); best = [idx, cand]; }
      });
    });
    if (!best) break;
    chosen[best[0]] = best[1];
  }
  return chosen.sort((a, b) => a.cat - b.cat);
}

export function buildDishData(allDishes, worldId, food) {
  const live = allDishes.filter((d) => d.world === worldId && d.costPerGuestILS > 0 && (d.cats || []).length && d.hidden !== true);
  const mk = (mode) => pool(live, mode);
  const items = mk(food);
  const DL = []; const STEPS = {}; const CAT = {};
  CAT.wat = catEntry('Still water'); CAT.ice = catEntry('Ice');
  const toRow = ({ d, cat }) => {
    const ing = (typeof d.ingText === 'string' ? parseIngText(d.ingText) : d.ing || []).filter((i) => i.n && i.q > 0);
    const rowIng = ing.map((i) => { const k = keyOf(i.n); if (!CAT[k]) CAT[k] = catEntry(i.n); return [k, i.q]; });
    const steps = typeof d.stepsText === 'string' ? d.stepsText.split('\n').map((x) => x.trim()).filter(Boolean) : d.steps || [];
    STEPS[d.id] = steps.length ? steps : (d.recipeUrl ? ['Recipe: ' + d.recipeUrl] : ['Cook it your way, or buy it ready-made.']);
    return [d.id, cat, d.name, d.kind || 'pareve', (d.diet || []).map((x) => TAG[x]).filter(Boolean).join(' '), d.workMin || 0, d.waitMin || 0, d.makeAhead ? 1 : 0, d.costPerGuestILS, (d.allergens || []).join(', '), rowIng, d.finishAtServing ? 1 : 0];
  };
  items.forEach((x) => DL.push(toRow(x)));
  const menus = (mode) => {
    const its = mode === 0 ? mk(0) : mk(1); const sc = mode === 0 ? 0.6 : 1;
    if (!its.length) return [[], [], []];
    // rows must exist for these dishes too, in case the other mode's menu is read before the page reloads
    return [0, 1, 2].map((t) => pickMenu(its, COUNTS[mode === 0 ? 'snack' : 'meal'][t], mode === 0 ? [0, 3] : [0, 1, 2, 3], t, sc, true).map((x) => x.d.id));
  };
  return { DL, STEPS, CAT, MENUS: menus(1), SNACKMENUS: menus(0) };
}
